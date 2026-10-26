# Pushup Calendar Requirements

## Storage And Security Direction

- GitHub Pages는 frontend UI만 담당한다.
- GitHub Pages는 정적 페이지이므로 DB password, service account, private key, server API secret 같은 비밀 정보를 포함하지 않는다.
- 브라우저로 내려가는 JavaScript, `.env` 빌드 결과, runtime config는 모두 공개될 수 있다고 본다.
- 운동 기록의 실제 저장과 write 권한 검사는 backend가 담당한다.

## Backend Auth Model

- 사용자는 GitHub Pages UI에서 로그인한다.
- backend는 로그인 정보를 검증한 뒤, 인증에 성공한 사용자에게만 짧게 만료되는 session token 또는 JWT를 발급한다.
- frontend는 발급받은 token을 코드나 GitHub 저장소에 저장하지 않는다.
- frontend는 token을 메모리에만 보관하고 backend API 호출 시 `Authorization: Bearer <token>` 형태로 전달한다.
- 새로고침 시 로그인이 풀릴 수 있어도 개인용 앱 기준으로는 허용한다.

## Backend Authorization Rules

- backend는 모든 write 요청마다 token의 서명, 만료 시간, 사용자 권한을 검증한다.
- write 권한은 보스 계정만 허용한다.
- read 권한은 정책에 따라 공개 또는 인증 사용자 전용으로 선택할 수 있다.
- CORS는 보조 장치일 뿐 인증/권한 검사의 대체 수단으로 사용하지 않는다.

## Token Handling

- GitHub Pages 코드에 고정 admin token을 넣지 않는다.
- 장기 token을 `localStorage`에 저장하지 않는다.
- HTTPS를 사용한다.
- JWT/session token은 짧은 만료 시간을 가진다.
- refresh token이 필요하다면 브라우저 JavaScript에 직접 노출하지 않고, `HttpOnly`, `Secure`, `SameSite` 쿠키 기반 세션을 검토한다.

## Recommended Architecture

```text
GitHub Pages frontend
  -> login request
Backend
  -> verify account
  -> issue short-lived session token/JWT
Frontend
  -> keep token in memory
  -> call backend with Authorization header
Backend
  -> verify token on every request
  -> read/write workout records from DB or file storage
```
