# Mini Chat

Ứng dụng chat đơn giản giống ChatGPT được xây dựng với Next.js 14+ (App Router) và TypeScript.

## Tính năng

- ✅ UI chat giống ChatGPT với streaming response
- ✅ Quản lý lịch sử hội thoại (tạo/xem/đổi tên/xoá)
- ✅ Lưu trữ localStorage (không cần database)
- ✅ Model LLM cố định trong code
- ✅ System prompt tự động
- ✅ Hỗ trợ dừng streaming
- ✅ Dark mode support

## Cài đặt

1. Clone repository và cài đặt dependencies:

```bash
npm install
```

2. Tạo file `.env.local` và thêm API key:

```
OPENAI_API_KEY=your_api_key_here
```

3. Cấu hình model ID trong `app/api/chat/route.ts`:

Thay đổi dòng:
```typescript
const MODEL_ID = "{{MODEL_ID}}";
```

Thành model bạn muốn sử dụng, ví dụ:
```typescript
const MODEL_ID = "gpt-4";
```

4. Chạy development server:

```bash
npm run dev
```

5. Mở [http://localhost:3000](http://localhost:3000) trong trình duyệt.

## Cấu trúc dự án

```
├── app/
│   ├── api/chat/route.ts    # API endpoint với streaming
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Main chat page
│   └── globals.css           # Global styles
├── components/
│   ├── ChatInput.tsx         # Input component
│   ├── ChatMessage.tsx       # Message bubble component
│   └── Sidebar.tsx           # Thread list sidebar
├── lib/
│   └── storage.ts            # localStorage utility
└── .env.local                # Environment variables (API key)
```

## Sử dụng

- Click "New Chat" để tạo cuộc trò chuyện mới
- Nhập tin nhắn và nhấn Enter để gửi (Shift+Enter để xuống dòng)
- Click vào thread trong sidebar để chuyển đổi giữa các cuộc trò chuyện
- Click menu 3 chấm để đổi tên hoặc xoá thread
- Click "Stop" để dừng streaming response

## Tech Stack

- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- OpenAI SDK
- localStorage cho lưu trữ

## Lưu ý

- API key chỉ được sử dụng ở server-side (không leak xuống client)
- Lịch sử hội thoại được lưu trong localStorage của trình duyệt
- Model ID được cố định trong code (không có UI selector)
- System prompt được tự động thêm vào mọi request
