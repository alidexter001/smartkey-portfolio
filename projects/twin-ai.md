# TWIN AI Studio

AI & media · Founder & lead engineer

A Windows interview assistant with French and English speech models, a personalized voice and a lip-synced avatar.

I founded TWIN AI Studio and built the Windows app end to end. A person can import their CV and project notes and ask follow-up questions in text or voice.

#### From a spoken question to a live reply

The Windows app captures a question from a microphone or headset and transcribes it locally. A FastAPI service coordinates Python workers and sends the question and relevant project context to NVIDIA-hosted inference. The reply can appear as text, play in the enrolled voice, or drive a lip-synced virtual camera. I built the Tauri and React interface and the workers that coordinate capture, model loading and playback.

#### Training the French and English transcription models

I trained TWIN Interview from multilingual Whisper tiny using 684 synthesized interview questions and recorded banking speech from MINDS-14. For TWIN Recorded, I adapted Whisper base and added human readings from FLEURS. I reserved distinct transcripts for evaluation to check whether a model could recognize technical terms in questions it had never seen.

I tested all four configurations on the same 32 held-out synthetic questions in French and English, with 340 reference words and 35 annotated technical terms. The times below measure one question from feature extraction to final text with the model already loaded on an RTX 4070 Laptop GPU (8 GB).

#### Transcription on 32 synthetic interview questions

| Model | Word error rate | Exact terms | Median decode | 95th percentile |
| --- | --- | --- | --- | --- |
| TWIN Recorded | 12.1% | 29/35 | 71.9 ms | 94.6 ms |
| TWIN Interview | 14.4% | 27/35 | 49.8 ms | 66.7 ms |
| Whisper base | 18.5% | 18/35 | 77.0 ms | 97.7 ms |
| Whisper large-v3 (production) | 1.5% | 32/35 | 1,226.5 ms | 1,502.1 ms |

TWIN Recorded recovered 11 more technical terms than stock Whisper base with identical decoding settings. Human speech changed the decision: on ten recorded English technical statements, Recorded had a 26.4% word error rate, compared with 4.7% for the large-v3 production decoder. I kept large-v3 for final transcripts where a missed term can change the meaning of the question.

#### Building the voice and measuring what listeners hear

I built TWIN Frame Voice on Qwen3-TTS-12Hz-0.6B-Base. Across 24 short English replies per engine, Frame Voice finished in 1.63 seconds at the median, compared with 1.77 seconds for the local Qwen renderer. Both used the same weights, enrolled voice and seeds, and produced identical final audio samples in this test.

In a separate streaming test the first audio chunk was ready in 284 ms at the median. In the running app, the headset playback clock recorded 953 ms for the opening reply and 525 ms for the follow-up. Measuring playback separately shows how much of the wait a listener actually experiences.

#### Rendering the virtual camera

TwinTalk uses MuseTalk 1.5 weights with an inference path I built for the avatar. On the same 720p portrait and audio clip, personalized TensorRT rendered 36.5 frames per second with TwinTalk and 39.2 with MuseTalk, against a 25 fps playback target. In a separate fixed-batch comparison, all 582 raw frames across an English and a French clip matched the reference exactly.

Technologies: React, TypeScript, Tauri, Python, FastAPI, NVIDIA inference

[Case study by Ali Alaoui](https://alialaoui.is-a.dev/projects/twin-ai.html)
- [Source code](https://github.com/BYPASS-IDC/TWIN-AI)
- [Model benchmark report (PDF, French)](https://alialaoui.is-a.dev/assets/twin-ai-voice-benchmarks-fr.pdf)
- [Validation report](https://github.com/BYPASS-IDC/TWIN-AI/blob/main/VALIDATION.md)
- [Demo film](https://twinaistudio.com/media/launch-film.mp4)
