# Supabase (백엔드) 기록

앱의 백엔드는 Supabase 프로젝트 "Health log"(서울 리전)예요. 이 폴더는 실제 DB와 서버 함수가 지금 어떻게 생겼는지를 저장소에 남겨 두는 곳이에요.

| 파일 | 내용 |
| --- | --- |
| `schema.sql` | 표, 색인, 함수, 트리거, 접근 정책(RLS), 파일 저장소 정책, 정기 실행. 2026-12-12 실제 DB에서 읽어 온 스냅샷 |
| `functions/push-cron/index.ts` | 알림 서버 함수 (10분마다 식사·수업·메모·문의 알림) |
| `functions/backup-cron/index.ts` | 자동 백업 서버 함수 (매일 03:00, 비공개 저장소 backups에 7일치 + 주간 4주치) |
| `functions/health-sync/index.ts` | 애플 건강 단축어에서 체중·수면·운동을 받아 저장하는 서버 함수 |

## 규칙

- 여기에는 비밀 값(알림 개인키, 정기 실행 비밀 값, 서비스 키)과 실제 회원 데이터를 넣지 않아요. 비밀 값은 Supabase vault와 함수 환경 변수에만 있어요.
- DB를 바꾸면(표·열·정책·함수) 같은 작업에서 `schema.sql`도 고쳐요. 서버 함수를 다시 배포하면 `functions/` 아래 파일도 같이 고쳐요.
- 실제 DB를 바꾸는 일은 영서님 OK를 받은 뒤에만 해요 (Notion Rules 3장).
- 처음 표들(schema1~5)은 마이그레이션 기록 없이 만들어져서, Supabase의 마이그레이션 목록만으로는 DB를 다시 만들 수 없어요. 그래서 마이그레이션 대신 현재 상태 전체를 `schema.sql`에 적어 둬요.

## 변경 기록

- 2026-12-12: 처음 작성. 운동 이름 변경 백업 표(`bak_exercise_rename_20261202`) 삭제, `app_errors(user_id)` 색인 추가를 반영했어요.
- 2026-12-16: 자동 백업 추가 (저장소 `backups`, 표 `backup_runs`, 정기 실행 `daily-backup`, 서버 함수 `backup-cron`).
- 2026-12-16: 오류·사용 기록 1년 지나면 지우는 정기 실행 `purge-old-logs` 추가.
- 2026-12-16: 관리자 오류 알림 (`notif_prefs.error` 열, `push-cron` 5번 항목).
- 2026-12-17: 앱 안 알림함 `notifications` 표(본인 행만 select/update/delete), `push-cron`이 보낼 때 같이 저장하고 안 읽은 수를 `badge`로 보냄. `purge-old-logs`가 읽은 지 30일·만든 지 90일 지난 알림 삭제.
- 2026-12-18: 운동 메모(영구 메모칸) `exercise_notes` 표 추가 (사람·운동 이름마다 하나, 기록 표와 같은 정책, 고친 사람·시간은 트리거 `exercise_notes_stamp`가 채움). `backup-cron` 백업 표 목록에 추가.
- 2027-01-01: 트레이너는 코드로 연결된 회원만 보고 고칠 수 있게 `staff_can_view`·`staff_can_edit`(과 `_text`)에 `trainer_links` 확인 추가. 관리자와 샘플 계정은 그대로.
