// Doubler: duplica a guitarra e abre em estéreo (efeito Haas).
//
// Esquerda = o sinal como chegou, sem latência nenhuma (dá para tocar
// monitorando ao vivo). Direita = o mesmo sinal atrasado pelo parâmetro
// "Delay". Com 10-30 ms o ouvido funde os dois lados numa guitarra larga,
// como se fossem duas gravações; acima de ~40 ms começa a soar como eco.
//
// "Pan" compensa a impressão de que a esquerda é mais alta (o ouvido puxa para
// o lado que chega primeiro). Ele só abaixa o lado oposto, nunca aumenta, então
// não estoura: no centro os dois lados têm ganho 1.
//
// Entra mono (1→2) ou estéreo (2→2). No estéreo a esquerda passa intacta e a
// direita sai atrasada.

#include <AudioUnitSDK/AUEffectBase.h>

#include <algorithm>
#include <cmath>
#include <iterator>
#include <numbers>
#include <vector>

namespace {

constexpr AudioUnitParameterID kParamDelay = 0;
constexpr float kDelayMinMs = 0.0f;
constexpr float kDelayMaxMs = 100.0f;
constexpr float kDelayDefaultMs = 20.0f;

// -100 = só esquerda, 0 = centro, +100 = só direita. Projetos salvos antes do
// Pan existir não trazem o valor e ficam no centro, soando como antes.
constexpr AudioUnitParameterID kParamPan = 1;
constexpr float kPanMax = 100.0f;
constexpr float kPanDefault = 0.0f;

// Ligado, compensa sozinho o puxão para a esquerda conforme o Delay, e o Pan
// vira um ajuste fino somado por cima.
constexpr AudioUnitParameterID kParamAutoCenter = 2;
constexpr float kAutoCenterDefault = 1.0f;

// Quanto de pan recentra cada delay. É uma aproximação do efeito de precedência
// (cresce rápido até ~10 ms, estabiliza, e some quando vira eco), não medida:
// varia com o som e com quem ouve.
struct CenterPoint {
	double ms;
	double pan;
};
constexpr CenterPoint kCenterCurve[] = { { 0, 0 }, { 1, 30 }, { 5, 55 }, { 10, 60 }, { 25, 60 },
	{ 40, 45 }, { 60, 25 }, { 100, 0 } };

double CenteringPan(double ms) noexcept
{
	for (size_t i = 1; i < std::size(kCenterCurve); ++i) {
		const auto& a = kCenterCurve[i - 1];
		const auto& b = kCenterCurve[i];
		if (ms <= b.ms) {
			return a.pan + (b.pan - a.pan) * (ms - a.ms) / (b.ms - a.ms);
		}
	}
	return 0.0;
}

// Mexer num controle com o som rolando faz o valor deslizar até o novo em vez
// de pular, o que daria um clique. 50 ms de constante de tempo.
constexpr double kGlideSeconds = 0.05;

} // namespace

class Doubler final : public ausdk::AUEffectBase {
public:
	explicit Doubler(AudioComponentInstance ci) : AUEffectBase(ci, /*inProcessesInPlace=*/false)
	{
		CreateElements();
		Globals()->UseIndexedParameters(3);
		SetParameter(kParamDelay, kDelayDefaultMs);
		SetParameter(kParamPan, kPanDefault);
		SetParameter(kParamAutoCenter, kAutoCenterDefault);
	}

	OSStatus Initialize() override
	{
		AUSDK_Require_noerr(AUEffectBase::Initialize());
		const double sampleRate = GetSampleRate();
		// +4: folga para a interpolação nunca ler a amostra que acabou de ser escrita.
		mLine.assign(static_cast<size_t>(std::ceil(sampleRate * kDelayMaxMs / 1000.0)) + 4, 0.0f);
		mWrite = 0;
		mGlideCoef = 1.0 - std::exp(-1.0 / (kGlideSeconds * sampleRate));
		mDelaySamples = TargetDelaySamples();
		mGains = TargetGains();
		return noErr;
	}

	void Cleanup() override
	{
		AUEffectBase::Cleanup();
		mLine.clear();
		mLine.shrink_to_fit();
	}

	OSStatus Reset(AudioUnitScope scope, AudioUnitElement element) override
	{
		std::fill(mLine.begin(), mLine.end(), 0.0f);
		mWrite = 0;
		mDelaySamples = TargetDelaySamples();
		mGains = TargetGains();
		return AUEffectBase::Reset(scope, element);
	}

	// Projetos salvos por versões antigas não trazem Pan nem Auto Center. Sem
	// isto eles abririam com a compensação ligada e soariam diferente.
	OSStatus RestoreState(CFPropertyListRef plist) override
	{
		const auto pan = GetParameter(kParamPan);
		const auto autoCenter = GetParameter(kParamAutoCenter);
		SetParameter(kParamPan, 0.0f);
		SetParameter(kParamAutoCenter, 0.0f);
		const OSStatus err = AUEffectBase::RestoreState(plist);
		if (err != noErr) {
			SetParameter(kParamPan, pan);
			SetParameter(kParamAutoCenter, autoCenter);
		}
		return err;
	}

	UInt32 SupportedNumChannels(const AUChannelInfo** outInfo) override
	{
		static constexpr AUChannelInfo kConfigs[] = { { 1, 2 }, { 2, 2 } };
		if (outInfo != nullptr) {
			*outInfo = kConfigs;
		}
		return 2;
	}

	OSStatus GetParameterInfo(AudioUnitScope scope, AudioUnitParameterID id,
		AudioUnitParameterInfo& info) override
	{
		AUSDK_Require(scope == kAudioUnitScope_Global, kAudioUnitErr_InvalidScope);
		AUSDK_Require(id <= kParamAutoCenter, kAudioUnitErr_InvalidParameter);
		info.flags = kAudioUnitParameterFlag_IsReadable | kAudioUnitParameterFlag_IsWritable;
		if (id == kParamAutoCenter) {
			FillInParameterName(info, CFSTR("Auto Center"), false);
			info.unit = kAudioUnitParameterUnit_Boolean;
			info.minValue = 0.0f;
			info.maxValue = 1.0f;
			info.defaultValue = kAutoCenterDefault;
			return noErr;
		}
		if (id == kParamPan) {
			FillInParameterName(info, CFSTR("Pan"), false);
			info.unit = kAudioUnitParameterUnit_Pan;
			info.minValue = -kPanMax;
			info.maxValue = kPanMax;
			info.defaultValue = kPanDefault;
			return noErr;
		}
		FillInParameterName(info, CFSTR("Delay"), false);
		info.unit = kAudioUnitParameterUnit_Milliseconds;
		info.minValue = kDelayMinMs;
		info.maxValue = kDelayMaxMs;
		info.defaultValue = kDelayDefaultMs;
		return noErr;
	}

	bool SupportsTail() noexcept AUSDK_RTSAFE override { return true; }
	Float64 GetTailTime() noexcept AUSDK_RTSAFE override { return kDelayMaxMs / 1000.0; }

	OSStatus ProcessBufferLists(AudioUnitRenderActionFlags& ioActionFlags,
		const AudioBufferList& in, AudioBufferList& out, UInt32 frames) noexcept AUSDK_RTSAFE override
	{
		AUSDK_Require(!mLine.empty(), kAudioUnitErr_Uninitialized);
		AUSDK_Require(in.mNumberBuffers >= 1 && out.mNumberBuffers >= 2,
			kAudioUnitErr_FormatNotSupported);

		// Só declara silêncio depois que a entrada ficou muda por mais tempo
		// que o delay máximo; até lá a direita ainda tem rabo para tocar.
		if (IsInputSilent(ioActionFlags, frames)) {
			ioActionFlags |= kAudioUnitRenderAction_OutputIsSilence;
			return noErr;
		}
		ioActionFlags &= ~kAudioUnitRenderAction_OutputIsSilence;

		const auto* srcL = static_cast<const float*>(in.mBuffers[0].mData);
		const auto* srcR =
			static_cast<const float*>(in.mBuffers[in.mNumberBuffers > 1 ? 1 : 0].mData);
		auto* dstL = static_cast<float*>(out.mBuffers[0].mData);
		auto* dstR = static_cast<float*>(out.mBuffers[1].mData);

		const size_t size = mLine.size();
		const double target = TargetDelaySamples();
		double delay = mDelaySamples;
		const Gains targetGains = TargetGains();
		Gains gains = mGains;

		for (UInt32 i = 0; i < frames; ++i) {
			// Lê as duas entradas antes de escrever qualquer saída: o host pode
			// passar o mesmo buffer para entrada e saída.
			const float left = srcL[i];
			const float right = srcR[i];

			mLine[mWrite] = right;
			delay += (target - delay) * mGlideCoef;
			gains.left += (targetGains.left - gains.left) * mGlideCoef;
			gains.right += (targetGains.right - gains.right) * mGlideCoef;

			double readPos = static_cast<double>(mWrite) - delay;
			if (readPos < 0.0) {
				readPos += static_cast<double>(size);
			}
			auto i0 = static_cast<size_t>(readPos);
			const auto frac = static_cast<float>(readPos - static_cast<double>(i0));
			if (i0 >= size) {
				i0 -= size;
			}
			const size_t i1 = (i0 + 1 == size) ? 0 : i0 + 1;

			dstL[i] = left * static_cast<float>(gains.left);
			dstR[i] = (mLine[i0] + (mLine[i1] - mLine[i0]) * frac) * static_cast<float>(gains.right);

			if (++mWrite == size) {
				mWrite = 0;
			}
		}

		mDelaySamples = delay;
		mGains = gains;
		return noErr;
	}

private:
	struct Gains {
		double left = 1.0;
		double right = 1.0;
	};

	// Curva de cosseno: suave perto do centro (25 → -0,7 dB, 50 → -3 dB) e muda
	// no extremo.
	Gains TargetGains() noexcept AUSDK_RTSAFE
	{
		double amount = GetParameter(kParamPan);
		if (GetParameter(kParamAutoCenter) >= 0.5f) {
			amount += CenteringPan(std::clamp(GetParameter(kParamDelay), kDelayMinMs, kDelayMaxMs));
		}
		const double pan = std::clamp(amount / kPanMax, -1.0, 1.0);
		const double cut = std::fabs(pan) >= 1.0 ? 0.0 : std::cos(std::fabs(pan) * std::numbers::pi / 2);
		return pan > 0 ? Gains{ cut, 1.0 } : Gains{ 1.0, cut };
	}

	double TargetDelaySamples() noexcept AUSDK_RTSAFE
	{
		const float ms = std::clamp(GetParameter(kParamDelay), kDelayMinMs, kDelayMaxMs);
		return static_cast<double>(ms) * GetSampleRate() / 1000.0;
	}

	std::vector<float> mLine;
	size_t mWrite = 0;
	double mDelaySamples = 0.0;
	double mGlideCoef = 1.0;
	Gains mGains;
};

AUSDK_COMPONENT_ENTRY(ausdk::AUBaseFactory, Doubler)
