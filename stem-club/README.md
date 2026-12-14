# STEM CLUB V4 — Suno + SoundCloud 원곡 정리 · 구간 추출 · 악기 믹서

기존 V3 기능은 유지하고 **Suno 링크 보관·미리듣기 및 Suno에서 정식 다운로드한 MP3/WAV 연결 기능**을 추가했습니다.

## 중요한 차이: Suno 링크 ≠ 오디오 원본 파일

- Suno의 `https://suno.com/song/...` 및 `https://suno.com/s/...` 공유 링크를 붙여넣어 라이브러리에 등록할 수 있습니다.
- 완전한 곡 링크(`song/<UUID>`)는 Suno 임베드로 미리듣기를 시도하며, 단축 링크는 원본 곡 페이지에서 들을 수 있습니다. 실제 표시/재생은 Suno의 접근 정책과 브라우저에 따라 달라질 수 있습니다.
- **공유 링크에서 오디오를 자동으로 다운로드하거나 로그인/다운로드 제한을 우회하는 기능은 없습니다.** 링크만 등록한 항목은 WAV 추출·파형·AI 분리를 사용할 수 없습니다.
- 직접 만든 Suno 곡을 **Suno Library 또는 Workspace의 ⋯ → Download → MP3/WAV**로 내려받아 해당 링크에 파일을 연결하면, 구간 선택·루프·WAV 저장을 바로 사용할 수 있습니다.
- 다운로드 한도 및 WAV 지원은 Suno 계정·요금제·시점에 따라 달라질 수 있습니다. https://help.suno.com/en/articles/2409921

## V4 새 기능

| 기능 | HTML만 열었을 때 | 로컬 서버 연결 시 |
|---|---|---|
| Suno 링크를 내 라이브러리에 등록 | 가능 (브라우저 저장소) | 가능 |
| Suno 페이지 미리듣기 | 곡 공유 상태에 따라 가능 | 곡 공유 상태에 따라 가능 |
| Suno에서 다운로드한 WAV/MP3 연결 | 가능, 현재 브라우저 세션 | 서버의 `local_library`에 영구 저장 |
| 원곡 파형·시작/끝 구간 선택·재생/일시정지/정지·루프 | 가능 (파일 필요) | 가능 |
| 선택 구간 WAV 추출 | 가능 (파일 필요) | 가능 |
| Suno 원곡 선택 구간 AI 4/6 스템 분리 | 불가 | 전체 의존성 설치 후 가능 |
| 체크박스로 여러 악기 동시 미리듣기·선택 구간 믹스 WAV | 분리 스템을 직접 넣으면 가능 | AI 분리 후 가능 |
| 기존 SoundCloud 링크 가져오기 | 불가 | FFmpeg + yt-dlp 필요 (V3 방식 유지) |

## 기본 사용: Suno 원곡을 샘플로 만들기

1. Suno에서 본인 제작 곡의 공유 링크를 복사합니다.
2. STEM CLUB에서 **✦ Suno 링크**를 누르고 붙여넣습니다.
3. 링크만 저장하려면 파일을 비워 둔 채 **Suno 곡 등록·파일 연결**을 누릅니다. 나중에 라이브러리에서 해당 곡을 눌러 **＋ Suno 원본 파일 연결**을 선택할 수 있습니다.
4. 즉시 편집하려면 파일 선택란에서 Suno에서 정식 다운로드한 **MP3/WAV**를 첨부합니다.
5. 파형의 시작·끝을 지정해 원하는 구간을 재생하거나 루프시키고 **↓ 선택 구간 믹스 WAV**로 내보냅니다.
6. 악기별 분리가 필요하면 아래 로컬 서버를 실행하고, 원곡에서 원하는 구간(1~480초)을 선택한 뒤 **선택 구간 AI 악기 분리**를 누릅니다.
7. 완료된 4/6개 스템 중 보컬·드럼·베이스 등을 복수 체크해 미리 듣고 WAV를 추출합니다. Suno v6에서 오디오 업로드·샘플 작업을 진행할 수 있습니다(계정별 기능·길이 제한 적용).

## 로컬 서버: 선택 사항

**Windows / macOS / Linux PC**에서 Python 3.10+와 FFmpeg/FFprobe를 설치하세요. 설치 후 프로젝트 폴더에서:

```bash
# 링크 + WAV 편집용 간단한 서버 (AI 분리 제외)
python -m pip install -r requirements_audio_only.txt
python server.py
```

AI 악기 자동 분리를 쓰려면 서버를 끈 뒤 전체 의존성을 설치하세요.

```bash
python -m pip install -r requirements.txt
python server.py
```

**http://127.0.0.1:8765**로 접속합니다. 모델 실행은 PC의 CPU/GPU·네트워크·메모리 상태에 영향을 받으며, 최초 Demucs 실행에는 추가 모델 다운로드가 필요할 수 있습니다.

- `requirements.txt`: FastAPI + FFmpeg(별도 설치) + Demucs + yt-dlp 등
- `requirements_link_only.txt`: V3 SoundCloud 링크 가져오기(FFmpeg 별도 설치)
- `requirements_audio_only.txt`: Suno 원곡 파일을 서버에 저장/편집(FFmpeg 별도 설치)
- 로컬 서버는 기본적으로 `127.0.0.1`에만 바인딩합니다.
- 파일 제한: 300 MB 이하, 원곡 길이 30분 이하. AI 분리는 한 번에 1~480초.

## 파일 설명

- `index.html`: STEM CLUB V4 전체 웹 화면 (독립 HTML)
- `server.py`: 로컬 Suno 파일 등록 API, 기존 SoundCloud URL 가져오기, 오디오 변환, AI 악기 분리
- `requirements*.txt`: 설치 범위별 패키지 목록
- `start_windows.bat` / `start_mac_linux.command`: 서버 실행 스크립트 (설치는 별도)
- `local_library/`: 서버를 실행하면 생성되는 파일 저장소

## 확인한 내용 / 검증하지 못한 내용

- JS 문법 검사 통과.
- 브라우저에서 Suno 링크 등록, 링크→파일 연결, 3초 WAV 재생, 0.5~1.5초 구간 내보내기 동작 검증.
- Python 테스트에서 Suno URL/권한 검증, WAV 업로드·변환·재생 경로, 4스템 구간 분리 요청의 API 흐름 검증.
- **실제 Suno 임베드의 라이브 재생, Demucs AI 모델 실행, 실제 SoundCloud 라이브 URL 다운로드는 이번 환경에서 검증하지 못했습니다.** 테스트한 AI 구간 분리 API는 모의 분리 작업을 사용했습니다.
- HTML만 열었을 때 연결한 로컬 MP3/WAV 파일은 새로고침하면 다시 선택해야 합니다. 서버에 가져온 파일은 `local_library`에 보관됩니다. 링크만 보관한 항목은 브라우저 저장소를 쓰므로 기록을 삭제하면 사라질 수 있습니다.

## GitHub Pages 안내
**브라우저 AI 분리(서버 없이):** 로컬 서버가 없으면 HTDemucs(ONNX Runtime Web, `demucs-web`)로 브라우저 안에서 바로 4트랙(보컬/드럼/베이스/그 외) 분리합니다. 최초 1회 AI 모델(약 170MB)을 Hugging Face에서 내려받아 브라우저 캐시에 저장합니다. 크롬/엣지(WebGPU)에서 가장 빠르며, 6트랙 분리는 로컬 서버가 필요합니다.

이 페이지는 삼생화 소개페이지와 별개로 관리하며, 소개페이지에서 링크하지 않고 검색 노출도 차단(noindex)합니다.

GitHub Pages에서는 정적 HTML만 실행됩니다. SoundCloud 음원 가져오기와 AI 스템 분리는 Python 서버가 필요하며 GitHub Pages에서 직접 실행되지 않습니다. 전체 로컬 서버 프로젝트는 ChatGPT에서 제공된 STEM CLUB V4 프로젝트 ZIP을 사용하세요.
