# TWIN AI Studio

AI & media · Founder & lead engineer

Multilingual Windows voice and video application.

I founded TWIN AI Studio and built the Windows app end to end. A person can import their CV and project notes and ask follow-up questions in text or voice.

The Tauri shell hosts the React interface. A local FastAPI service connects the interface to Python workers that coordinate microphone or headset capture, local transcription, NVIDIA-hosted responses, speech synthesis, and the lip-synced virtual camera. I coordinate worker loading, playback, and the first playable video frames.

Technologies: React, TypeScript, Tauri, Python, FastAPI, NVIDIA inference

[Case study by Ali Alaoui](https://alialaoui.is-a.dev/projects/twin-ai.html)
- [Source code](https://github.com/BYPASS-IDC/TWIN-AI)
- [Validation report](https://github.com/BYPASS-IDC/TWIN-AI/blob/main/VALIDATION.md)
- [Demo film](https://twinaistudio.com/media/launch-film.mp4)
