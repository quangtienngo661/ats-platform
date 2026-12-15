# Ngân hàng câu hỏi phỏng vấn — bản nháp chờ duyệt (12/12/2026)

Nguồn: các file `*.json` cùng thư mục (AI soạn, chưa nạp vào DB). Duyệt xong mới seed. Sửa thẳng trong JSON hoặc ghi chú số câu cần sửa.

## React.js (45 câu)

### Dễ

1. JSX là gì và nó khác HTML ở những điểm nào?
   - JSX là cú pháp mở rộng của JavaScript, được compile thành các lời gọi tạo React element
   - Dùng className thay class, htmlFor thay for, thuộc tính viết camelCase
   - Nhúng biểu thức JavaScript bằng dấu ngoặc nhọn; mọi thẻ phải đóng
   - Một component phải trả về một root element hoặc Fragment
2. Props và state khác nhau như thế nào?
   - Props do component cha truyền xuống, component con chỉ đọc, không được sửa trực tiếp
   - State là dữ liệu nội bộ của component, thay đổi qua setter và gây re-render
   - Props chảy một chiều từ cha xuống con; con muốn đổi thì gọi callback do cha truyền
3. Vì sao hiện nay người ta ưu tiên function component và hooks thay vì class component?
   - Hooks cho phép dùng state và lifecycle trong function component, code ngắn hơn, bớt boilerplate với this
   - Tái sử dụng logic bằng custom hook, thay cho HOC và render props dễ lồng sâu
   - Logic liên quan được gom lại một chỗ thay vì tách ra nhiều lifecycle method
   - Class component vẫn chạy được; error boundary hiện vẫn cần class
4. Khi gọi setState từ useState, vì sao giá trị state không đổi ngay trong cùng lần chạy hàm đó?
   - State là snapshot của lần render hiện tại; setter chỉ lên lịch một lần render mới
   - Giá trị mới chỉ có ở lần render kế tiếp
   - Cần giá trị dựa trên state trước đó thì dùng functional update: setCount(c => c + 1)
5. Prop key khi render một danh sách dùng để làm gì và nên chọn giá trị nào?
   - Giúp React nhận diện phần tử nào thêm, xoá hay đổi chỗ khi reconcile danh sách
   - Nên dùng id ổn định và duy nhất trong danh sách anh em, ví dụ id từ database
   - Dùng index làm key dễ gây sai state khi danh sách bị sắp xếp lại hoặc chèn xoá
6. Controlled component và uncontrolled component với ô input khác nhau thế nào?
   - Controlled: giá trị input nằm trong React state, gán qua value và cập nhật bằng onChange
   - Uncontrolled: DOM tự giữ giá trị, đọc khi cần qua ref hoặc FormData
   - Controlled dễ validate và phản hồi tức thì; uncontrolled ít re-render hơn và đơn giản hơn với form nhỏ
7. useEffect dùng để làm gì và dependency array ảnh hưởng đến nó ra sao?
   - Dùng để đồng bộ component với hệ thống bên ngoài như API, subscription, timer, DOM
   - Mảng rỗng: chạy sau lần render đầu; có dependency: chạy lại khi giá trị thay đổi
   - Không truyền mảng: chạy sau mỗi lần render
8. Virtual DOM là gì và React dùng nó để làm gì?
   - Là cây object JavaScript mô tả UI, nhẹ hơn thao tác DOM thật
   - Khi state đổi, React tạo cây mới, so với cây cũ rồi chỉ cập nhật phần khác biệt lên DOM
   - Lợi ích chính là mô hình lập trình khai báo, không phải lúc nào cũng nhanh hơn DOM thủ công
9. Trong React có những cách nào để render có điều kiện?
   - Toán tử ba ngôi, toán tử && và if/return sớm trong component
   - Lưu ý với &&: giá trị 0 sẽ bị render ra màn hình, nên ép thành boolean
   - Trả về null để không render gì
10. Quy tắc khi dùng hooks (Rules of Hooks) là gì và vì sao phải tuân theo?
   - Chỉ gọi hook ở cấp cao nhất của component hoặc custom hook, không trong if, vòng lặp hay hàm lồng
   - Chỉ gọi hook từ function component hoặc custom hook có tên bắt đầu bằng use
   - React xác định state của từng hook theo thứ tự gọi, nên thứ tự phải giống nhau mỗi lần render
11. Lifting state up nghĩa là gì và khi nào cần làm?
   - Đưa state lên component cha gần nhất của các component cần dùng chung
   - Cha truyền dữ liệu xuống qua props và truyền callback để con cập nhật
   - Cần làm khi hai component anh em phải đồng bộ cùng một dữ liệu
12. Fragment dùng khi nào và có lợi gì so với thẻ div bọc ngoài?
   - Cho phép trả về nhiều element mà không thêm node thừa vào DOM
   - Tránh làm hỏng cấu trúc HTML như table, ul hoặc layout flex, grid
   - Cú pháp rút gọn là <></>; cần key thì dùng <Fragment key>
13. useRef dùng để làm gì và khác useState ở điểm nào?
   - Giữ một giá trị thay đổi được qua các lần render, truy cập qua ref.current
   - Thay đổi ref.current không gây re-render, khác với state
   - Dùng để truy cập DOM node (focus, scroll) hoặc lưu giá trị như timer id
14. Prop children là gì và composition giúp ích gì cho thiết kế component?
   - children là nội dung đặt giữa thẻ mở và thẻ đóng của component
   - Cho phép tạo component bao ngoài (layout, card, modal) mà không biết trước nội dung bên trong
   - Composition thường tốt hơn kế thừa và tránh truyền props qua nhiều tầng
15. Khi gắn event handler như onClick, vì sao viết onClick={handle} khác với onClick={handle()}?
   - onClick={handle} truyền tham chiếu hàm, React gọi khi sự kiện xảy ra
   - onClick={handle()} gọi hàm ngay lúc render và truyền kết quả trả về, thường gây lỗi hoặc vòng lặp render
   - Cần truyền tham số thì bọc arrow function: onClick={() => handle(id)}
### Trung bình

16. Những nguyên nhân nào khiến một component React re-render?
   - State của chính nó thay đổi hoặc context mà nó dùng thay đổi
   - Component cha re-render thì con mặc định re-render theo, dù props không đổi
   - Đổi state sang giá trị giống hệt (Object.is) thì React có thể bỏ qua
   - Chỉ thay đổi props không tự gây re-render nếu cha không render lại
17. React.memo, useMemo và useCallback khác nhau thế nào và khi nào nên dùng, khi nào không?
   - React.memo bỏ qua re-render component khi props giống nhau theo so sánh nông
   - useMemo cache kết quả tính toán; useCallback cache tham chiếu hàm giữa các lần render
   - Chỉ có ích khi tính toán tốn kém hoặc cần tham chiếu ổn định cho component con memo hoặc dependency
   - Dùng tràn lan thêm chi phí so sánh và làm code khó đọc; nên đo trước
18. Tại sao phải viết hàm cleanup trong useEffect, và cho ví dụ cụ thể?
   - Cleanup chạy trước lần effect kế tiếp và khi component unmount
   - Dùng để huỷ subscription, event listener, timer, WebSocket, tránh memory leak
   - Với fetch có thể dùng AbortController hoặc cờ ignore để bỏ kết quả của request cũ
19. Khi nào dùng Context API và khi nào nên dùng thư viện state như Redux hoặc Zustand?
   - Context hợp với dữ liệu ít đổi, đọc ở nhiều nơi như theme, ngôn ngữ, thông tin user
   - Mọi component dùng context đều re-render khi value đổi, nên không phù hợp state đổi liên tục
   - Redux hoặc Zustand cho phép subscribe theo từng phần state, có devtools và middleware
   - Chọn theo quy mô và độ phức tạp, không cần thư viện ngoài cho app nhỏ
20. Khi fetch dữ liệu trong useEffect ở client, có những vấn đề gì và thư viện như TanStack Query giải quyết ra sao?
   - Race condition khi request cũ trả về sau request mới; cần huỷ hoặc bỏ qua kết quả cũ
   - Phải tự xử lý loading, error, cache, retry, dedupe request
   - TanStack Query cung cấp cache theo query key, refetch, invalidation và trạng thái sẵn có
21. Bạn xử lý form phức tạp trong React như thế nào, so sánh controlled form tự viết với React Hook Form?
   - Controlled form re-render theo từng lần gõ, đơn giản nhưng chậm với form lớn
   - React Hook Form chủ yếu dùng uncontrolled input và ref nên ít re-render
   - Kết hợp schema validation như Zod để validate nhất quán
   - React 19 có useActionState và form action để xử lý submit và trạng thái pending
22. Stale closure trong React hooks là gì? Cho một tình huống dễ gặp và cách tránh.
   - Hàm trong effect hoặc callback giữ giá trị state và props của lần render lúc nó được tạo
   - Ví dụ setInterval trong effect với mảng dependency rỗng luôn đọc giá trị cũ
   - Khắc phục bằng functional update, khai báo đủ dependency, hoặc lưu giá trị mới nhất vào ref
23. Strict Mode trong môi trường development làm gì, và vì sao effect của bạn có thể chạy hai lần?
   - Strict Mode cố ý render hai lần và mount, unmount, mount lại để lộ side effect không thuần
   - Chỉ xảy ra ở development, không ảnh hưởng bản production
   - Effect hai lần là dấu hiệu thiếu cleanup; cách sửa là viết cleanup đúng, không tắt Strict Mode
24. Custom hook là gì, khi nào nên tách một custom hook?
   - Là hàm có tên bắt đầu bằng use, bên trong gọi các hook khác để đóng gói logic có state
   - Nên tách khi logic lặp lại ở nhiều component hoặc làm component khó đọc
   - Mỗi lần gọi custom hook tạo state độc lập, không chia sẻ state giữa các nơi gọi
25. Error boundary là gì, bắt được và không bắt được những loại lỗi nào?
   - Bắt lỗi xảy ra khi render, trong lifecycle và constructor của cây con, rồi hiển thị UI dự phòng
   - Không bắt lỗi trong event handler, code async như setTimeout hoặc promise, và lỗi của chính boundary
   - Hiện vẫn viết bằng class component hoặc dùng thư viện như react-error-boundary
   - Trong Next.js App Router dùng file error.tsx
26. Code splitting với React.lazy và Suspense hoạt động thế nào, và bạn nên tách ở những chỗ nào?
   - React.lazy nhận hàm import() động, chunk chỉ tải khi component được render lần đầu
   - Suspense hiển thị fallback trong lúc chunk đang tải
   - Nên tách theo route hoặc thành phần nặng hiếm dùng như editor, chart, modal
27. Khi nào nên chuyển từ useState sang useReducer?
   - State có nhiều trường liên quan nhau hoặc logic cập nhật phức tạp theo nhiều loại action
   - Reducer gom logic cập nhật vào một chỗ, là hàm thuần nên dễ test
   - Có thể kết hợp với context để truyền dispatch xuống sâu mà tham chiếu ổn định
28. Vì sao render một danh sách vài nghìn dòng thì chậm, và bạn xử lý thế nào?
   - Quá nhiều DOM node và nhiều component phải render và reconcile mỗi lần state đổi
   - Dùng virtualization (react-window, TanStack Virtual) để chỉ render phần đang nhìn thấy
   - Có thể phân trang, memo từng dòng, giữ key ổn định và tránh tạo prop mới mỗi lần render
29. Vì sao đồng bộ state này sang state khác bằng useEffect thường là dấu hiệu code chưa tốt?
   - Giá trị suy ra được từ props hoặc state có thể tính ngay trong lúc render, không cần state riêng
   - Dùng effect để set state gây render thừa và dễ lệch dữ liệu
   - Tính toán nặng thì dùng useMemo; reset state theo prop thì đổi key của component
30. useLayoutEffect khác useEffect ở điểm nào và khi nào cần dùng?
   - useLayoutEffect chạy đồng bộ sau khi DOM cập nhật nhưng trước khi trình duyệt paint
   - useEffect thường chạy sau paint nên không chặn hiển thị
   - Dùng khi cần đo kích thước hoặc vị trí DOM rồi chỉnh ngay để tránh nhấp nháy
   - Chạy nặng trong useLayoutEffect sẽ chặn paint
### Khó

31. Thuật toán reconciliation của React so sánh hai cây như thế nào và dựa trên những giả định nào?
   - Hai element khác type thì huỷ cây con cũ và dựng mới, mất state bên trong
   - Cùng type thì giữ instance và chỉ cập nhật props thay đổi
   - Với danh sách dùng key để khớp các phần tử, nhờ đó độ phức tạp gần O(n) thay vì O(n^3)
   - Định nghĩa component bên trong component khác tạo type mới mỗi lần render nên bị remount
32. Kiến trúc Fiber là gì và nó giải quyết vấn đề gì so với stack reconciler cũ?
   - Fiber là cấu trúc dữ liệu đại diện cho một đơn vị công việc, tạo thành cây liên kết
   - Cho phép chia việc render thành các phần nhỏ, tạm dừng, tiếp tục hoặc bỏ đi
   - Là nền tảng cho concurrent rendering và ưu tiên cập nhật
   - Gồm giai đoạn render (có thể ngắt) và giai đoạn commit (đồng bộ, không ngắt)
33. Concurrent rendering là gì, useTransition và useDeferredValue giúp gì cho trải nghiệm người dùng?
   - Render có thể bị ngắt để xử lý cập nhật khẩn cấp như gõ phím trước
   - useTransition đánh dấu cập nhật state là không khẩn cấp và cung cấp cờ isPending
   - useDeferredValue trì hoãn một giá trị để phần render nặng không chặn input
   - Không giảm tổng thời gian tính toán, chỉ đổi thứ tự ưu tiên
34. Suspense hoạt động như thế nào về bản chất, và lồng nhiều Suspense boundary ảnh hưởng gì?
   - Component đang chờ dữ liệu hoặc code sẽ suspend; Suspense gần nhất hiển thị fallback
   - Hoạt động với lazy, use(promise) và nguồn dữ liệu tương thích Suspense, không phải fetch trong useEffect
   - Boundary lồng nhau cho phép phần khác của trang hiển thị sớm, tránh loading toàn trang
   - Cần đặt ranh giới có chủ đích để tránh layout nhảy và hiệu ứng thác nước
35. Server Components khác Client Components thế nào, và ranh giới "use client" trong Next.js App Router hoạt động ra sao?
   - Server Component chạy trên server, không gửi JavaScript của nó xuống client và có thể truy cập backend trực tiếp
   - Không dùng được state, effect hay event handler; các thứ đó cần Client Component
   - "use client" đánh dấu ranh giới; mọi thứ module đó import cũng thành client code
   - Server Component truyền được cho Client Component qua children; props phải serialize được
36. Hydration là gì và nguyên nhân thường gặp của lỗi hydration mismatch trong Next.js?
   - Hydration gắn event handler và state vào HTML do server render sẵn, React tái dùng DOM đó
   - Mismatch xảy ra khi HTML server khác kết quả render đầu tiên ở client
   - Nguyên nhân hay gặp: Date.now, Math.random, window hoặc localStorage, HTML lồng sai
   - Cách sửa: chuyển phần phụ thuộc client vào useEffect, hoặc suppressHydrationWarning khi chênh lệch có chủ ý
37. Server Actions trong Next.js hoạt động ra sao và cần lưu ý gì về bảo mật?
   - Là hàm async chạy trên server với "use server", gọi từ form hoặc client, thực chất là endpoint POST
   - Phải xác thực, phân quyền và validate input trong từng action, vì ai cũng gọi trực tiếp được
   - Không để lộ secret hoặc dữ liệu nhạy cảm qua giá trị trả về hoặc closure
   - Sau khi thay đổi dữ liệu dùng revalidatePath hoặc revalidateTag để làm mới cache
38. Streaming SSR với loading.tsx và Suspense trong App Router cải thiện trải nghiệm tải trang như thế nào?
   - Server gửi HTML theo từng phần, phần chưa sẵn sàng hiển thị fallback rồi được thay khi xong
   - Phần nhanh hiển thị sớm, không bị chặn bởi truy vấn chậm, cải thiện TTFB và cảm nhận tốc độ
   - loading.tsx tự bọc segment bằng Suspense; có thể đặt Suspense chi tiết hơn quanh phần chậm
   - Phần tương tác vẫn cần hydrate sau khi JavaScript tải về
39. Ứng dụng React bị chậm, bạn chẩn đoán và xử lý như thế nào?
   - Dùng React DevTools Profiler để xem component nào render nhiều, tốn thời gian và vì sao render
   - Dùng Performance tab của Chrome để phân biệt chậm do render, JavaScript hay mạng
   - Xử lý theo nguyên nhân: đưa state xuống gần nơi dùng, memo hoá, virtualize, tách bundle
   - Đo lại sau khi sửa, không tối ưu theo cảm tính
40. Với ứng dụng React lớn, bạn thiết kế quản lý state như thế nào để dễ bảo trì?
   - Phân loại state: server state, UI state cục bộ, state toàn cục, state trên URL và state của form
   - Server state dùng thư viện cache như TanStack Query hoặc Server Components, không chép vào store toàn cục
   - Giữ state gần nơi dùng nhất; chỉ nâng lên hoặc đưa vào store khi nhiều nơi cần
   - Tổ chức code theo feature và hạn chế phụ thuộc chéo giữa các feature
41. React Compiler giải quyết vấn đề gì và nó thay đổi cách bạn dùng useMemo, useCallback ra sao?
   - Là compiler ở build time tự động memo hoá component và giá trị dựa trên phân tích code
   - Giảm nhu cầu viết tay useMemo, useCallback, React.memo trong phần lớn trường hợp
   - Yêu cầu code tuân thủ Rules of React như render thuần, không mutate props hoặc state
   - Vẫn có thể cần memo thủ công ở vài trường hợp, ví dụ kiểm soát dependency của effect
42. Automatic batching trong React 18 và 19 là gì, và khi nào cần flushSync?
   - Nhiều lần setState trong cùng một tick được gộp thành một lần render, kể cả trong promise, timeout, event native
   - Trước React 18 chỉ gộp trong event handler của React
   - flushSync ép React cập nhật DOM ngay, dùng hiếm khi cần đọc DOM ngay sau cập nhật
   - Lạm dụng flushSync làm mất lợi ích batching và giảm hiệu năng
43. Hook use trong React 19 là gì và nó giúp truyền dữ liệu từ Server Component sang Client Component như thế nào?
   - use đọc giá trị của promise hoặc context, và khác hook thường là gọi được trong điều kiện, vòng lặp
   - Khi promise chưa xong, component suspend và Suspense gần nhất hiển thị fallback
   - Server Component có thể truyền promise làm prop sang Client Component để stream dữ liệu mà không chặn render
   - Không nên tạo promise mới trong Client Component mỗi lần render; promise phải ổn định
44. Trong Next.js App Router, điều gì quyết định một route được render tĩnh hay động?
   - Route mặc định được render tĩnh tại build nếu không dùng dữ liệu gắn với từng request
   - Dùng API động như cookies(), headers(), searchParams hoặc fetch no-store khiến route render theo request
   - Có thể dùng generateStaticParams cho route có tham số, và revalidate để làm mới định kỳ
   - Cần cân nhắc tải trên server và độ tươi của dữ liệu khi chọn
45. useOptimistic và optimistic update hoạt động thế nào, và cần xử lý gì khi request thất bại?
   - Hiển thị ngay kết quả giả định trong UI trong lúc action đang chạy, không chờ server
   - useOptimistic gắn với transition hoặc action; khi action kết thúc, state tự quay về giá trị thật
   - Khi lỗi, UI trở lại trạng thái thật và nên báo lỗi cho người dùng
   - Với thư viện như TanStack Query có thể rollback qua onMutate và onError

## Node.js & NestJS (45 câu)

### Dễ

1. Event loop trong Node.js là gì, và vì sao Node.js chạy một thread chính mà vẫn xử lý được nhiều request cùng lúc?
   - Code JavaScript chạy trên một thread chính, mỗi lúc chỉ chạy một callback
   - Tác vụ I/O được giao cho libuv hoặc hệ điều hành, không chặn thread chính
   - Khi I/O xong, callback được đưa lại vào event loop để chạy
2. Callback, Promise và async/await khác nhau thế nào? Khi nào bạn chọn cái nào?
   - Callback lồng nhau dễ thành callback hell, xử lý lỗi rải rác
   - Promise biểu diễn kết quả trong tương lai, nối chuỗi bằng then và catch
   - async/await là cú pháp trên Promise, đọc như code tuần tự, bắt lỗi bằng try/catch
3. CommonJS (require) và ES Modules (import) khác nhau những điểm chính nào?
   - CommonJS load đồng bộ, dùng require và module.exports
   - ES Modules dùng import/export tĩnh, bật bằng "type": "module" hoặc đuôi .mjs
   - ESM hỗ trợ top-level await; hai hệ module có quy tắc tương tác riêng
4. Trong package.json, dependencies khác devDependencies thế nào, và package-lock.json dùng để làm gì?
   - dependencies cần khi chạy production; devDependencies chỉ cần lúc build và test
   - package-lock.json ghim phiên bản chính xác của cả cây dependency
   - Nhờ lock file, mọi máy cài ra cùng một cây package, build lặp lại được
5. Promise.all và Promise.allSettled khác nhau thế nào, bạn dùng mỗi cái khi nào?
   - Promise.all reject ngay khi một promise reject, các kết quả khác bị bỏ
   - Promise.allSettled đợi tất cả xong và trả trạng thái fulfilled hoặc rejected của từng cái
   - Dùng allSettled khi chấp nhận thành công một phần và muốn xử lý từng lỗi
6. Module trong NestJS là gì, và decorator @Module nhận những thuộc tính nào?
   - Module gom controller và provider của một tính năng thành một khối
   - Các thuộc tính chính: imports, controllers, providers, exports
   - Provider chỉ được module khác dùng khi được exports và module kia imports
7. Controller và service (provider) trong NestJS khác nhau thế nào, vì sao nên tách ra?
   - Controller nhận request HTTP, định tuyến, gọi service và trả response
   - Service chứa business logic, không biết gì về HTTP
   - Tách ra giúp tái sử dụng logic và test từng lớp độc lập
8. Dependency injection trong NestJS hoạt động như thế nào? @Injectable dùng để làm gì?
   - Nest có IoC container, tự tạo và cấp provider qua constructor theo kiểu hoặc token
   - @Injectable đánh dấu class là provider để container quản lý
   - Provider phải được đăng ký trong providers của module; mặc định là singleton
9. DTO là gì, và bạn dùng ValidationPipe cùng class-validator để kiểm tra dữ liệu đầu vào ra sao?
   - DTO là class mô tả hình dạng dữ liệu vào, gắn decorator như @IsString, @IsEmail
   - ValidationPipe kiểm tra body dựa trên decorator, sai thì trả 400 kèm danh sách lỗi
   - Đăng ký global bằng app.useGlobalPipes hoặc dùng trên từng route
10. Hai tùy chọn whitelist và transform của ValidationPipe làm gì?
   - whitelist loại bỏ thuộc tính không có decorator trong DTO
   - forbidNonWhitelisted kèm theo sẽ báo lỗi thay vì lặng lẽ loại bỏ
   - transform biến plain object thành instance DTO và ép kiểu param, query theo khai báo
11. Trong controller NestJS, bạn lấy route param, query string và body của request bằng cách nào?
   - Dùng decorator @Param, @Query và @Body ở tham số của handler
   - Giá trị param và query mặc định là string
   - Dùng pipe như ParseIntPipe hoặc ParseUUIDPipe để ép kiểu và kiểm tra
12. NestJS xử lý lỗi thế nào khi bạn throw NotFoundException trong một handler, và khi throw một Error thường thì sao?
   - Các class kế thừa HttpException được exception filter mặc định đổi thành response đúng status code
   - Error thường không phải HttpException nên bị trả về 500 Internal Server Error
   - Message lỗi nội bộ không nên lộ ra client
13. Bạn quản lý biến môi trường trong một ứng dụng NestJS như thế nào?
   - Dùng @nestjs/config: ConfigModule đọc file .env, ConfigService lấy giá trị
   - Không commit file .env chứa secret; chỉ commit file mẫu .env.example
   - Node 20 cũng có cờ --env-file để nạp file .env
14. npm install và npm ci khác nhau thế nào, vì sao CI thường dùng npm ci?
   - npm ci xóa node_modules rồi cài đúng theo package-lock.json
   - npm ci báo lỗi nếu package.json và lock file không khớp
   - Kết quả lặp lại được và thường nhanh hơn, hợp cho CI
15. NestJS mặc định chạy trên Express, vậy platform adapter là gì và khi nào bạn cân nhắc chuyển sang Fastify?
   - Nest trừu tượng hóa HTTP framework bên dưới qua adapter, mặc định là Express
   - Có thể đổi sang Fastify bằng FastifyAdapter, phần lớn code Nest giữ nguyên
   - Fastify thường nhanh hơn, nhưng middleware và plugin Express-specific phải kiểm tra lại
### Trung bình

16. Hãy mô tả thứ tự một request đi qua các thành phần của NestJS, từ lúc vào đến lúc trả response.
   - Thứ tự vào: middleware, guard, phần trước của interceptor, pipe, rồi handler
   - Sau handler: phần sau của interceptor, rồi response trả về
   - Exception filter bắt lỗi ném ra ở bất kỳ bước nào kể từ sau middleware
17. Guard khác middleware ở điểm nào, và vì sao việc phân quyền nên đặt trong guard?
   - Guard nhận ExecutionContext, biết handler và controller nào sắp chạy
   - Dùng Reflector đọc metadata như @Roles để quyết định cho qua hay không
   - Middleware không biết handler đích nên không hợp để phân quyền theo route
18. Interceptor trong NestJS dùng để làm gì? Cho vài ví dụ thực tế.
   - Interceptor bọc quanh handler, chạy logic trước và sau qua next.handle() trả Observable
   - Dùng cho logging, đo thời gian, biến đổi response, cache, timeout
   - Có thể dùng toán tử RxJS như map, tap, timeout, catchError
19. Pipe trong NestJS có hai vai trò nào? Cho ví dụ pipe có sẵn.
   - Transformation: chuyển đổi dữ liệu đầu vào, ví dụ ParseIntPipe
   - Validation: kiểm tra dữ liệu, ném exception nếu sai, ví dụ ValidationPipe, ParseUUIDPipe
   - Pipe áp dụng ở mức param, method, controller hoặc global
20. Provider scope trong NestJS gồm những loại nào, và scope REQUEST ảnh hưởng gì đến hiệu năng?
   - DEFAULT là singleton dùng chung toàn app, TRANSIENT tạo instance mới cho mỗi nơi inject
   - REQUEST tạo instance mới cho mỗi request
   - Scope REQUEST lan lên mọi provider phụ thuộc vào nó, tăng chi phí tạo object
21. Circular dependency trong NestJS là gì và bạn xử lý nó thế nào?
   - Hai provider hoặc module phụ thuộc lẫn nhau nên Nest không resolve được
   - Cách chữa tạm: forwardRef() kết hợp @Inject ở cả hai phía
   - Cách tốt hơn: tách logic chung ra module hoặc service thứ ba để phá vòng
22. Bạn triển khai xác thực bằng JWT với Passport trong NestJS như thế nào?
   - Lúc login, kiểm tra credential rồi JwtService ký access token
   - JwtStrategy kế thừa PassportStrategy, hàm validate trả user gắn vào request
   - Bảo vệ route bằng AuthGuard('jwt'); access token ngắn hạn, kèm refresh token
23. Bạn lưu mật khẩu người dùng như thế nào cho an toàn?
   - Không bao giờ lưu plaintext; băm bằng thuật toán chậm như bcrypt hoặc argon2
   - Có salt riêng cho mỗi mật khẩu, cost factor điều chỉnh được
   - So sánh bằng hàm compare của thư viện, không tự so chuỗi hash
24. JWT đã phát hành thì không thu hồi được ngay khi hết hạn. Bạn xử lý việc logout hoặc thu hồi token thế nào?
   - Giữ access token ngắn hạn, dùng refresh token lưu phía server để cấp lại
   - Refresh token rotation, xóa hoặc vô hiệu refresh token khi logout
   - Cần thu hồi tức thì thì lưu denylist (jti) trong Redis tới lúc token hết hạn
25. Khi nào bạn viết custom exception filter, và nó hoạt động ra sao?
   - Dùng @Catch và ArgumentsHost để bắt exception, tự định dạng response
   - Thống nhất format lỗi toàn API và ghi log lỗi
   - Có thể ánh xạ lỗi thư viện, ví dụ lỗi unique constraint của database, sang 409
26. Làm sao đảm bảo cấu hình sai thì ứng dụng NestJS báo lỗi ngay lúc khởi động thay vì lỗi muộn khi chạy?
   - ConfigModule.forRoot nhận validationSchema (Joi) hoặc hàm validate (class-validator)
   - Thiếu hoặc sai biến môi trường thì app fail fast khi boot
   - Dùng registerAs để gom cấu hình theo namespace có kiểu rõ ràng
27. Bạn viết unit test cho một service NestJS phụ thuộc vào repository và một service khác như thế nào?
   - Dùng Test.createTestingModule, thay dependency bằng mock qua useValue hoặc overrideProvider
   - Mock bằng jest.fn, đặt giá trị trả về cho từng ca
   - Assert giá trị trả về và các lần gọi dependency, kể cả nhánh lỗi
28. Khi test code truy cập database, bạn chọn mock hay dùng database thật? Ưu nhược điểm của từng cách?
   - Mock chạy nhanh, không cần hạ tầng, nhưng không bắt được lỗi SQL hay constraint
   - Database thật, ví dụ Postgres qua Testcontainers, bắt được lỗi tích hợp nhưng chậm hơn và cần Docker
   - Thường unit test mock cho logic, service test dùng database thật cho phần nối DB
29. Vì sao nên đưa tác vụ nặng vào background job với BullMQ, và các thành phần chính của nó là gì?
   - Tránh làm request chờ lâu hoặc timeout; API trả về nhanh, job chạy ngầm
   - Producer thêm job vào queue lưu trong Redis, processor (worker) lấy job ra xử lý
   - Trong Nest dùng @nestjs/bullmq với @Processor và WorkerHost
30. Job BullMQ bị lỗi thì bạn cấu hình retry và quản lý job thất bại như thế nào?
   - Đặt attempts và backoff (fixed hoặc exponential) cho job
   - Job hết lượt thử chuyển sang trạng thái failed, giữ lại để kiểm tra hoặc chạy lại
   - Cấu hình removeOnComplete và removeOnFail để Redis không phình to
### Khó

31. Hãy mô tả các phase của event loop trong Node.js, và vị trí của process.nextTick cùng microtask của Promise.
   - Các phase: timers, pending callbacks, poll, check (setImmediate), close callbacks
   - process.nextTick và microtask Promise chạy xen giữa các callback, nextTick trước microtask
   - setTimeout(0) so với setImmediate trong cùng main module không đảm bảo thứ tự
32. Điều gì xảy ra khi bạn chạy một tác vụ CPU nặng đồng bộ trong request handler, và bạn phát hiện cũng như xử lý nó thế nào?
   - Event loop bị chặn, mọi request khác đều chờ, kể cả healthcheck
   - Phát hiện bằng event loop delay (perf_hooks monitorEventLoopDelay) hoặc profiling
   - Giải quyết: chuyển sang worker thread, tiến trình riêng hoặc job queue; chia nhỏ công việc
33. Worker threads, cluster và child_process khác nhau thế nào, mỗi loại dùng cho tình huống nào?
   - Worker threads: thread trong cùng process, hợp tác vụ CPU, có thể chia sẻ bộ nhớ qua SharedArrayBuffer
   - Cluster: fork nhiều process cùng lắng nghe một port để tận dụng nhiều core cho HTTP
   - child_process: chạy chương trình hoặc script riêng, giao tiếp qua IPC hoặc stdio
34. Service Node.js của bạn có bộ nhớ tăng dần theo thời gian. Bạn chẩn đoán memory leak như thế nào?
   - Theo dõi process.memoryUsage hoặc metric heap để xác nhận heap tăng liên tục
   - Chụp nhiều heap snapshot (--inspect, Chrome DevTools) rồi so sánh để tìm object tích lũy
   - Nguyên nhân hay gặp: cache toàn cục không giới hạn, listener không gỡ, timer, closure giữ tham chiếu
35. Backpressure trong Node.js streams là gì, và bạn xử lý nó thế nào khi xử lý file lớn?
   - Writable xử lý chậm hơn Readable thì dữ liệu tích tụ trong bộ nhớ
   - write() trả false thì phải tạm dừng đọc và đợi sự kiện 'drain'
   - Dùng pipeline (stream/promises) để tự xử lý backpressure và dọn dẹp khi lỗi
36. Vì sao worker xử lý queue phải idempotent, và bạn thiết kế idempotency cho một job như "gửi email mời phỏng vấn" thế nào?
   - Queue thường giao ít nhất một lần nên job có thể chạy lặp do retry hoặc stalled
   - Dùng idempotency key hoặc jobId cố định, kiểm tra trạng thái trước khi thực hiện side effect
   - Ghi nhận đã gửi bằng unique constraint hoặc upsert, đừng chỉ dựa vào bộ nhớ
37. Làm sao scale worker BullMQ lên nhiều instance, và vì sao job chạy lâu có thể bị coi là stalled?
   - Tăng concurrency mỗi worker và chạy nhiều instance cùng lắng nghe một queue
   - Worker phải gia hạn lock của job định kỳ, nếu không job bị coi là stalled
   - Code chặn event loop làm gia hạn lock trễ, job bị chạy lại ở worker khác
38. Bạn dùng transaction ở tầng service NestJS thế nào, và cần tránh những lỗi nào khi làm vậy?
   - Gom các thao tác cần atomic vào một transaction, throw lỗi thì rollback
   - Truyền transaction client (tx) xuống các hàm repository, hoặc dùng context lan truyền
   - Giữ transaction ngắn, không gọi API ngoài bên trong; chọn isolation level phù hợp
39. Vấn đề dual-write khi vừa ghi database vừa publish event là gì, và outbox pattern giải quyết nó thế nào?
   - Ghi DB thành công nhưng publish event lỗi (hoặc ngược lại) gây dữ liệu lệch nhau
   - Ghi event vào bảng outbox trong cùng transaction với dữ liệu nghiệp vụ
   - Một relay đọc outbox rồi publish; consumer phải idempotent vì có thể nhận trùng
40. NestJS hỗ trợ những transport nào cho microservices, và @MessagePattern khác @EventPattern ra sao?
   - Transport có sẵn: TCP, Redis, NATS, RabbitMQ, Kafka, MQTT, gRPC
   - @MessagePattern là request-response, phía gọi chờ phản hồi
   - @EventPattern là fire-and-forget, không có phản hồi; đảm bảo giao nhận phụ thuộc transport
41. Bạn xây dựng observability cho một API NestJS chạy production như thế nào?
   - Structured logging dạng JSON kèm correlation ID cho mỗi request
   - Metrics theo rate, errors, duration (ví dụ Prometheus) và tracing phân tán với OpenTelemetry
   - Healthcheck liveness và readiness, ví dụ @nestjs/terminus, để orchestrator điều phối
42. Graceful shutdown của một ứng dụng NestJS cần làm những gì khi nhận SIGTERM?
   - Gọi app.enableShutdownHooks() để Nest chạy các hook OnModuleDestroy và OnApplicationShutdown
   - Ngừng nhận request mới, đợi request đang chạy xong rồi đóng HTTP server
   - Đóng worker queue, kết nối database và Redis, hoàn tất job đang chạy trước khi thoát
43. Khi gặp uncaughtException hoặc unhandledRejection ở production, bạn nên làm gì với process?
   - Sau uncaughtException, trạng thái process không còn đáng tin để tiếp tục chạy
   - Ghi log đầy đủ rồi thoát có kiểm soát, để PM2 hoặc Kubernetes khởi động lại
   - Không dùng handler để nuốt lỗi; sửa gốc và dọn dẹp tài nguyên trước khi thoát
44. API của bạn gặp lỗi hết connection database khi tải tăng. Bạn điều tra và xử lý connection pool như thế nào?
   - Tổng pool size nhân số instance không được vượt max_connections của database
   - Tìm connection bị giữ lâu: transaction không đóng, query chậm, gọi ngoài trong transaction
   - Đặt timeout, giảm pool mỗi instance hoặc dùng pooler như PgBouncer, và giới hạn concurrency
45. Làm sao scale ngang một Socket.IO gateway của NestJS lên nhiều instance mà client vẫn nhận đúng sự kiện?
   - Mỗi instance chỉ biết socket của mình nên cần adapter chung, ví dụ Redis adapter
   - Load balancer cần sticky session nếu còn dùng HTTP long-polling
   - State phiên đặt ngoài process (Redis hoặc database) để instance nào cũng phục vụ được

## SQL & Database Design (45 câu)

### Dễ

1. Primary key và foreign key khác nhau thế nào, và mỗi loại đảm bảo điều gì cho dữ liệu?
   - Primary key định danh duy nhất mỗi dòng, không NULL, mỗi bảng chỉ có một
   - Foreign key tham chiếu tới key của bảng khác, đảm bảo referential integrity
   - Không thể chèn giá trị không tồn tại ở bảng cha
2. INNER JOIN và LEFT JOIN khác nhau như thế nào? Cho một ví dụ khi bạn bắt buộc phải dùng LEFT JOIN.
   - INNER JOIN chỉ trả các dòng khớp ở cả hai bảng
   - LEFT JOIN giữ mọi dòng bảng trái, cột bảng phải là NULL nếu không khớp
   - Ví dụ: liệt kê tất cả job kể cả job chưa có ứng viên
3. WHERE và HAVING khác nhau ở điểm nào?
   - WHERE lọc từng dòng trước khi GROUP BY
   - HAVING lọc các nhóm sau khi aggregate, dùng được hàm như COUNT, SUM
   - Điều kiện không cần aggregate nên đặt ở WHERE cho hiệu quả
4. Khi dùng GROUP BY, vì sao không thể SELECT một cột không nằm trong GROUP BY và không nằm trong hàm aggregate?
   - Mỗi nhóm gồm nhiều dòng, cột đó có nhiều giá trị nên không xác định được giá trị trả về
   - PostgreSQL báo lỗi; cần thêm cột vào GROUP BY hoặc bọc bằng aggregate
   - Ngoại lệ: cột phụ thuộc hàm vào primary key đã nằm trong GROUP BY
5. UNIQUE constraint khác PRIMARY KEY như thế nào?
   - Một bảng chỉ có một primary key nhưng có thể có nhiều UNIQUE
   - Primary key không cho NULL
   - Trong PostgreSQL, cột UNIQUE vẫn cho phép nhiều giá trị NULL
6. Kể tên các loại constraint thường dùng và nói vì sao nên đặt ràng buộc ở database chứ không chỉ ở code ứng dụng.
   - NOT NULL, UNIQUE, CHECK, PRIMARY KEY, FOREIGN KEY, DEFAULT
   - Database là lớp bảo vệ cuối cùng, nhiều service hoặc script cùng ghi dữ liệu
   - Validation ở ứng dụng có thể bị bỏ qua hoặc gặp race condition
7. Normalization là gì và mục đích của nó? Giải thích ngắn gọn 1NF, 2NF, 3NF.
   - Tổ chức bảng để giảm dư thừa và tránh lỗi update, insert, delete anomaly
   - 1NF: giá trị nguyên tử, không có nhóm lặp
   - 2NF: không phụ thuộc một phần vào composite key; 3NF: không phụ thuộc bắc cầu vào cột không phải key
8. Quan hệ many-to-many giữa ứng viên và kỹ năng được thiết kế trong database quan hệ như thế nào?
   - Dùng bảng trung gian (junction table) chứa foreign key tới cả hai bảng
   - Primary key là composite của hai foreign key, hoặc thêm unique constraint
   - Có thể thêm cột riêng của quan hệ như số năm kinh nghiệm
9. DELETE, TRUNCATE và DROP TABLE khác nhau thế nào?
   - DELETE xóa từng dòng theo điều kiện, ghi log từng dòng, kích hoạt trigger
   - TRUNCATE xóa toàn bộ dòng nhanh, không có WHERE
   - DROP xóa luôn cấu trúc bảng; trong PostgreSQL TRUNCATE và DROP đều có thể rollback trong transaction
10. UNION và UNION ALL khác nhau thế nào, và khi nào nên chọn cái nào?
   - UNION loại bỏ dòng trùng nên phải sort hoặc hash, chậm hơn
   - UNION ALL giữ mọi dòng, nhanh hơn
   - Dùng UNION ALL khi chắc chắn không trùng hoặc chấp nhận trùng
11. COUNT(*) và COUNT(tên_cột) cho kết quả khác nhau khi nào?
   - COUNT(*) đếm mọi dòng của nhóm
   - COUNT(cột) bỏ qua các dòng có giá trị NULL ở cột đó
   - COUNT(DISTINCT cột) đếm giá trị khác nhau, cũng bỏ NULL
12. Vì sao `WHERE cột = NULL` không trả về kết quả mong muốn? Phải viết thế nào cho đúng?
   - NULL nghĩa là không xác định, so sánh với NULL cho kết quả UNKNOWN chứ không phải TRUE
   - Dùng IS NULL hoặc IS NOT NULL
   - Có thể dùng IS DISTINCT FROM để so sánh coi NULL như một giá trị
13. ON DELETE CASCADE, SET NULL và RESTRICT của foreign key khác nhau thế nào? Khi nào dùng cái nào?
   - CASCADE xóa theo các dòng con, SET NULL gán NULL cho cột tham chiếu, RESTRICT chặn việc xóa
   - CASCADE hợp với dữ liệu phụ thuộc hoàn toàn cha, ví dụ các dòng chi tiết của đơn
   - Dữ liệu quan trọng, cần lưu vết thì dùng RESTRICT, tránh xóa dây chuyền ngoài ý muốn
14. FULL OUTER JOIN trả về những dòng nào, và bạn dùng nó trong tình huống nào?
   - Trả mọi dòng của cả hai bảng, phía không khớp là NULL
   - Dùng để so sánh hai tập dữ liệu, tìm bản ghi chỉ có ở một bên
   - Ví dụ: đối soát dữ liệu giữa hai hệ thống
15. Surrogate key và natural key khác nhau thế nào? Bạn thường chọn loại nào làm primary key và vì sao?
   - Natural key là dữ liệu có nghĩa nghiệp vụ như email; surrogate key là id sinh tự động không mang nghĩa
   - Natural key có thể đổi giá trị hoặc không thật sự duy nhất
   - Surrogate key ổn định, gọn cho foreign key; vẫn nên thêm UNIQUE trên natural key
### Trung bình

16. Trong PostgreSQL, B-tree index và Hash index khác nhau thế nào, và khi nào dùng mỗi loại?
   - B-tree hỗ trợ =, <, >, BETWEEN, ORDER BY và prefix LIKE, là loại mặc định
   - Hash index chỉ hỗ trợ so sánh bằng, không dùng cho range hay sort
   - B-tree phù hợp gần như mọi trường hợp; hash hiếm khi đáng dùng
17. Với composite index trên (a, b, c), thứ tự cột ảnh hưởng thế nào tới việc index được dùng? Bạn quyết định thứ tự ra sao?
   - Index dùng hiệu quả khi truy vấn lọc theo tiền tố bên trái: a, (a,b), (a,b,c)
   - Lọc chỉ theo b hoặc c thường không tận dụng được index tốt
   - Đặt cột lọc bằng trước, cột range sau, cân nhắc selectivity và nhu cầu sort
18. Bạn đọc kết quả EXPLAIN ANALYZE như thế nào để tìm nguyên nhân một câu query chậm?
   - So sánh estimated rows với actual rows, lệch nhiều thì statistics sai
   - Chú ý Seq Scan trên bảng lớn, loại join, Sort tràn ra disk
   - EXPLAIN ANALYZE chạy query thật nên cần cẩn thận với câu lệnh ghi dữ liệu
19. N+1 query là gì, vì sao nó nguy hiểm và có những cách nào để khắc phục?
   - Một query lấy danh sách rồi chạy thêm N query cho từng phần tử, tốn nhiều round trip
   - Khắc phục: JOIN hoặc eager loading, hoặc batch bằng WHERE id IN (...)
   - Phát hiện bằng query log hoặc công cụ APM
20. ACID là gì? Giải thích từng thuộc tính bằng một ví dụ chuyển tiền giữa hai tài khoản.
   - Atomicity: trừ và cộng tiền cùng thành công hoặc cùng bị rollback
   - Consistency: giữ các ràng buộc, ví dụ số dư không âm
   - Isolation: giao dịch đồng thời không thấy trạng thái dở dang của nhau
   - Durability: đã commit thì không mất, nhờ WAL
21. Non-repeatable read và phantom read khác nhau thế nào? Isolation level nào của PostgreSQL ngăn được chúng?
   - Non-repeatable read: đọc lại cùng một dòng thì giá trị đã bị transaction khác sửa
   - Phantom read: chạy lại cùng điều kiện thì xuất hiện hoặc mất dòng
   - Read Committed không ngăn cả hai; Repeatable Read của PostgreSQL ngăn cả hai nhờ snapshot
   - Read Uncommitted trong PostgreSQL hoạt động như Read Committed
22. Soft delete là gì? Nêu ưu nhược điểm và vấn đề với unique constraint khi dùng soft delete.
   - Đánh dấu deleted_at thay vì xóa thật, giữ được lịch sử và khôi phục dễ
   - Mọi query phải lọc bản ghi đã xóa, dễ quên; dữ liệu phình dần
   - Unique cần partial unique index: UNIQUE ... WHERE deleted_at IS NULL
23. Bạn quản lý database migration như thế nào để thay đổi schema an toàn giữa các môi trường?
   - Migration là file có version, lưu trong git, chạy theo thứ tự bằng công cụ như Prisma Migrate
   - Không sửa tay trên database đang chạy; migration đã áp dụng thì không sửa lại
   - Thay đổi phải tương thích với code phiên bản cũ và có kế hoạch rollback
24. Covering index và index-only scan là gì? Khi nào chúng giúp ích?
   - Index chứa đủ cột mà query cần nên không phải đọc bảng (heap)
   - Dùng INCLUDE để thêm cột vào index mà không dùng làm khóa tìm kiếm
   - Cần visibility map cập nhật nhờ VACUUM, nếu không vẫn phải đọc heap
25. Có index nhưng PostgreSQL vẫn không dùng nó. Những nguyên nhân thường gặp là gì?
   - Áp hàm lên cột, ví dụ WHERE lower(email) = ..., trừ khi có expression index
   - LIKE '%abc' có wildcard đầu, hoặc kiểu dữ liệu không khớp phải ép kiểu
   - Điều kiện kém chọn lọc nên planner thấy Seq Scan rẻ hơn, hoặc statistics lỗi thời
26. GIN index là gì và dùng cho những kiểu dữ liệu hoặc truy vấn nào trong PostgreSQL?
   - Inverted index, ánh xạ từng phần tử bên trong giá trị tới các dòng chứa nó
   - Dùng cho jsonb, array, full-text search (tsvector)
   - Đọc nhanh nhưng ghi chậm và index lớn hơn B-tree
27. So sánh OFFSET pagination và keyset pagination. Vì sao OFFSET chậm khi trang sâu?
   - OFFSET phải quét rồi bỏ qua N dòng đầu, càng sâu càng chậm
   - Keyset dùng điều kiện WHERE (cột sort) > giá trị cuối trang trước, tận dụng index
   - Keyset không nhảy tới trang bất kỳ được, cần cột sort duy nhất hoặc thêm id để phá hòa
28. Window function khác GROUP BY ở điểm nào? Cho ví dụ dùng ROW_NUMBER hoặc RANK.
   - GROUP BY gộp nhiều dòng thành một, window function giữ nguyên từng dòng
   - Dùng OVER (PARTITION BY ... ORDER BY ...)
   - Ví dụ: lấy ứng viên điểm cao nhất của mỗi job bằng ROW_NUMBER
29. Optimistic locking và pessimistic locking khác nhau thế nào? Khi nào chọn cách nào?
   - Pessimistic: khóa dòng ngay bằng SELECT ... FOR UPDATE, người khác phải chờ
   - Optimistic: dùng cột version, UPDATE ... WHERE version = x, thất bại thì retry hoặc báo lỗi
   - Optimistic hợp khi xung đột hiếm; pessimistic hợp khi xung đột nhiều và chi phí retry cao
30. Chọn UUID hay bigint tự tăng làm primary key? Nêu trade-off.
   - bigint nhỏ gọn, chèn tuần tự nên B-tree index hiệu quả
   - UUID tạo được ở client hoặc nhiều nơi, khó đoán, thuận lợi khi gộp dữ liệu
   - UUIDv4 ngẫu nhiên gây phân mảnh index; UUIDv7 có thứ tự thời gian giảm vấn đề này
### Khó

31. MVCC trong PostgreSQL hoạt động thế nào, và vì sao reader không chặn writer?
   - Mỗi UPDATE tạo phiên bản dòng mới, bản cũ vẫn còn cho các snapshot đang đọc
   - Mỗi transaction thấy dữ liệu theo snapshot dựa trên transaction id
   - Bản cũ chết (dead tuple) được dọn bởi VACUUM, nếu không sẽ gây table bloat
32. Deadlock xảy ra như thế nào trong database? Làm sao phát hiện và giảm thiểu nó?
   - Hai transaction giữ lock và chờ lock của nhau, tạo vòng chờ
   - PostgreSQL tự phát hiện và hủy một transaction, ứng dụng cần retry
   - Phòng tránh: khóa theo thứ tự nhất quán, giữ transaction ngắn, khóa sớm bằng FOR UPDATE
33. SELECT ... FOR UPDATE SKIP LOCKED dùng để làm gì? Cho ví dụ dùng nó xây dựng job queue trên PostgreSQL.
   - Bỏ qua các dòng đang bị transaction khác khóa thay vì chờ
   - Nhiều worker cùng lấy job mà không giẫm lên nhau và không bị block
   - Cần cập nhật trạng thái trong cùng transaction; đánh đổi là không bảo đảm thứ tự nghiêm ngặt
34. Serializable isolation level trong PostgreSQL hoạt động thế nào và ứng dụng cần xử lý gì khi dùng nó?
   - Dùng Serializable Snapshot Isolation, theo dõi các phụ thuộc đọc-ghi để phát hiện bất thường
   - Ngăn được write skew mà Repeatable Read không ngăn được
   - Transaction có thể bị hủy với serialization_failure (40001), ứng dụng phải retry
35. Table partitioning trong PostgreSQL là gì? Khi nào nên dùng và nó mang lại lợi ích cùng hạn chế nào?
   - Chia bảng lớn thành các partition theo range, list hoặc hash
   - Lợi ích: partition pruning khi lọc theo partition key, xóa dữ liệu cũ bằng DROP partition
   - Hạn chế: unique constraint phải chứa partition key, query không lọc theo key vẫn quét mọi partition
36. Khi nào bạn chấp nhận denormalization? Phân tích trade-off và cách giữ dữ liệu nhất quán.
   - Chấp nhận khi đọc nhiều hơn ghi và JOIN trở thành điểm nghẽn đã đo được
   - Đánh đổi: dữ liệu trùng lặp, ghi phức tạp hơn, nguy cơ lệch dữ liệu
   - Giữ nhất quán bằng trigger, materialized view hoặc cập nhật trong cùng transaction
37. Thiết kế dữ liệu multi-tenant cho một hệ thống SaaS: so sánh các mô hình shared schema, schema per tenant và database per tenant.
   - Shared schema với cột tenant_id: rẻ, dễ vận hành nhưng cách ly yếu, noisy neighbor
   - Schema hoặc database per tenant: cách ly và backup riêng tốt hơn nhưng migration và chi phí tăng theo số tenant
   - Chọn theo số lượng tenant, yêu cầu bảo mật và tuân thủ
38. Row-Level Security trong PostgreSQL là gì và nó giúp gì cho multi-tenant? Cần lưu ý gì khi dùng?
   - Policy gắn với bảng, tự thêm điều kiện lọc theo tenant vào mọi query
   - Giảm rủi ro quên WHERE tenant_id trong code ứng dụng
   - Superuser và owner bỏ qua RLS trừ khi FORCE; cần truyền tenant qua biến session và để ý chi phí performance
39. Làm sao thêm một cột NOT NULL vào bảng hàng trăm triệu dòng mà không gây downtime?
   - Thêm cột nullable (hoặc có default hằng số, PostgreSQL 11+ không rewrite bảng) rồi backfill theo từng batch
   - Thêm CHECK (cột IS NOT NULL) NOT VALID, sau đó VALIDATE CONSTRAINT rồi mới SET NOT NULL
   - Triển khai theo expand-contract để code cũ và mới cùng chạy được
40. Tạo index trên bảng lớn đang chạy production sao cho không chặn ghi? Cần lưu ý điều gì?
   - Dùng CREATE INDEX CONCURRENTLY, không khóa ghi nhưng chậm hơn và không chạy trong transaction
   - Nếu thất bại sẽ để lại index INVALID, cần xóa và tạo lại
   - Đặt lock_timeout cho các lệnh DDL khác để tránh xếp hàng chặn toàn bộ truy vấn
41. Replication lag là gì? Với read replica bất đồng bộ, bạn xử lý vấn đề đọc dữ liệu cũ (stale read) như thế nào?
   - Replica nhận WAL chậm hơn primary nên có thể thấy dữ liệu cũ
   - Giải pháp: read-your-writes bằng cách đọc từ primary sau khi ghi, hoặc chờ replica đạt LSN cần thiết
   - Synchronous replication giảm lag nhưng tăng latency ghi và giảm availability
42. Table bloat trong PostgreSQL là gì, vì sao xảy ra và bạn xử lý, giám sát nó thế nào?
   - Dead tuple từ UPDATE và DELETE chiếm chỗ, bảng và index phình to, scan chậm
   - Autovacuum dọn dead tuple, cần tinh chỉnh ngưỡng cho bảng ghi nhiều
   - VACUUM thường không trả đĩa cho hệ điều hành; VACUUM FULL khóa bảng, pg_repack ít gián đoạn hơn
43. Một transaction chạy rất lâu gây ra những vấn đề gì cho cả database và các lần migration?
   - Giữ snapshot cũ nên VACUUM không dọn được dead tuple, gây bloat
   - Giữ lock, chặn DDL; DDL đang chờ lại chặn mọi query phía sau nó
   - Phát hiện qua pg_stat_activity; đặt statement_timeout và idle_in_transaction_session_timeout
44. Sharding khác partitioning thế nào? Chọn shard key ra sao và hệ quả với truy vấn cùng transaction giữa các shard?
   - Partitioning chia bảng trong một server, sharding phân tán dữ liệu qua nhiều server
   - Shard key cần phân bố đều, tránh hot shard và phù hợp truy vấn chính
   - Join và transaction xuyên shard khó và đắt, resharding phức tạp
45. Bạn cần ghi dữ liệu vào database và gửi một message sang hệ thống khác một cách đáng tin cậy. Transactional outbox pattern giải quyết vấn đề này thế nào?
   - Dual write (ghi DB rồi publish) có thể thất bại một nửa, gây lệch dữ liệu
   - Ghi message vào bảng outbox trong cùng transaction với dữ liệu nghiệp vụ
   - Tiến trình riêng đọc outbox rồi publish; bảo đảm at-least-once nên consumer phải idempotent

## Data Structures & Algorithms (45 câu)

### Dễ

1. Big-O notation là gì và tại sao khi so sánh thuật toán người ta lại dùng nó?
   - Mô tả tốc độ tăng của thời gian chạy hoặc bộ nhớ theo kích thước input n
   - Bỏ hằng số và số hạng bậc thấp, chỉ giữ thành phần tăng nhanh nhất
   - Thường nói về cận trên, hay dùng cho worst case
   - Giúp so sánh thuật toán độc lập với phần cứng và ngôn ngữ
2. Với n bằng một triệu phần tử, thuật toán O(n log n) và thuật toán O(n^2) khác nhau thế nào trong thực tế?
   - O(n log n) cỡ 2 x 10^7 phép tính, chạy trong chưa đến một giây
   - O(n^2) cỡ 10^12 phép tính, mất hàng chục phút đến hàng giờ
   - Khác biệt tăng rất nhanh khi n lớn nên chọn thuật toán quan trọng hơn tối ưu vi mô
3. Truy cập phần tử thứ i trong array và trong linked list khác nhau như thế nào về độ phức tạp, và vì sao?
   - Array truy cập O(1) vì các phần tử nằm liên tiếp, tính địa chỉ bằng chỉ số
   - Linked list phải đi từ đầu qua từng node nên O(n)
   - Array thân thiện với cache hơn do bộ nhớ liên tục
4. Chèn hoặc xóa một phần tử ở đầu danh sách thì array và linked list chênh nhau thế nào?
   - Linked list chèn hoặc xóa ở đầu chỉ cần đổi con trỏ, O(1)
   - Array phải dịch chuyển toàn bộ phần tử còn lại nên O(n)
   - Chèn giữa linked list vẫn cần O(n) để tìm vị trí trước
5. Stack là gì? Cho một ví dụ thực tế dùng stack.
   - Cấu trúc LIFO: phần tử vào sau ra trước
   - push và pop đều O(1)
   - Ví dụ: call stack, undo, kiểm tra ngoặc cân bằng, đánh giá biểu thức
6. Queue là gì và khác stack ở điểm nào? Khi nào bạn cần dùng queue?
   - Queue là FIFO: vào trước ra trước, enqueue và dequeue đều O(1)
   - Stack là LIFO, lấy ra phần tử vừa thêm gần nhất
   - Dùng cho hàng đợi công việc, BFS, buffer xử lý theo thứ tự đến
7. Hash table hoạt động như thế nào và độ phức tạp tìm kiếm là bao nhiêu?
   - Hash function biến key thành chỉ số của bucket trong mảng
   - Insert, lookup, delete trung bình O(1)
   - Worst case O(n) khi nhiều key đụng nhau vào cùng một bucket
8. Binary search hoạt động ra sao, cần điều kiện gì và độ phức tạp là bao nhiêu?
   - Yêu cầu dữ liệu đã sắp xếp và truy cập ngẫu nhiên được
   - Mỗi bước so sánh với phần tử giữa rồi loại bỏ một nửa
   - Time O(log n), space O(1) nếu làm bằng vòng lặp; một triệu phần tử cần khoảng 20 bước
9. Insertion sort hoạt động thế nào và nó phù hợp trong trường hợp nào?
   - Lần lượt chèn từng phần tử vào đúng chỗ trong phần đã sắp xếp phía trước
   - Worst và average O(n^2), best case O(n) khi dữ liệu gần như đã sắp xếp
   - In-place O(1) bộ nhớ phụ, stable; hợp với mảng nhỏ hoặc gần sắp xếp
10. Merge sort hoạt động thế nào và độ phức tạp thời gian, bộ nhớ là bao nhiêu?
   - Chia đôi mảng đệ quy, sắp xếp từng nửa rồi trộn hai nửa đã sắp xếp
   - Time O(n log n) ở mọi trường hợp
   - Cần O(n) bộ nhớ phụ và là stable sort
11. Quick sort chọn pivot và partition như thế nào, và khi nào nó chậm đi?
   - Chọn pivot, đưa phần tử nhỏ hơn sang trái và lớn hơn sang phải, rồi đệ quy hai phía
   - Average O(n log n), in-place
   - Worst case O(n^2) khi pivot luôn quá lệch, ví dụ mảng đã sắp xếp mà pivot là phần tử đầu
12. Stable sort nghĩa là gì và tại sao tính chất này đôi khi quan trọng?
   - Các phần tử có khóa bằng nhau giữ nguyên thứ tự tương đối ban đầu
   - Quan trọng khi sắp xếp nhiều lần theo nhiều tiêu chí, ví dụ sort theo tên rồi theo điểm
   - Merge sort và insertion sort stable; quick sort kiểu thông thường thì không
13. Space complexity là gì? Cho ví dụ một thuật toán O(1) và một thuật toán O(n) về bộ nhớ.
   - Lượng bộ nhớ phụ thuật toán cần thêm theo kích thước input
   - O(1): duyệt mảng để tính tổng hoặc tìm max chỉ với vài biến
   - O(n): merge sort hoặc tạo bản sao mảng; đệ quy tốn thêm bộ nhớ call stack
14. Làm sao kiểm tra một mảng có phần tử trùng lặp? So sánh vài cách và độ phức tạp của chúng.
   - Brute force hai vòng lặp: O(n^2) time, O(1) space
   - Sắp xếp rồi so sánh phần tử kề nhau: O(n log n) time
   - Dùng hash set: O(n) time trung bình nhưng tốn O(n) space
15. Doubly linked list khác singly linked list ở điểm nào và đánh đổi gì?
   - Mỗi node có thêm con trỏ prev nên duyệt được cả hai chiều
   - Xóa một node khi đã có con trỏ tới nó là O(1), không cần tìm node đứng trước
   - Tốn thêm bộ nhớ cho con trỏ và phải cập nhật nhiều con trỏ hơn
### Trung bình

16. Binary search tree (BST) có tính chất gì và độ phức tạp của search, insert phụ thuộc vào đâu?
   - Mọi key ở cây con trái nhỏ hơn node và ở cây con phải lớn hơn node
   - Search và insert tốn O(h) với h là chiều cao của cây
   - Cây cân bằng h bằng log n; cây lệch thành danh sách thì h bằng n, O(n)
17. Inorder, preorder và postorder traversal khác nhau thế nào? Inorder trên BST cho ra điều gì?
   - Inorder: trái, gốc, phải; preorder: gốc trước; postorder: gốc sau cùng
   - Inorder trên BST cho các key theo thứ tự tăng dần
   - Preorder hợp để sao chép cây, postorder hợp để xóa cây; cả ba đều O(n)
18. Tại sao cần self-balancing tree như AVL hay red-black tree? Chúng đạt được điều đó bằng cách nào?
   - BST thường có thể bị lệch khi chèn dữ liệu đã sắp xếp, thành O(n)
   - Sau insert hoặc delete, cây dùng rotation để giữ chiều cao O(log n)
   - Nhờ vậy search, insert, delete đều đảm bảo O(log n) ở worst case
19. Binary heap là gì và được lưu trữ như thế nào? Các thao tác chính có độ phức tạp bao nhiêu?
   - Cây nhị phân gần đầy; min-heap thì cha luôn nhỏ hơn hoặc bằng con
   - Thường lưu trong mảng, con của chỉ số i nằm ở 2i+1 và 2i+2
   - Peek O(1); insert và extract-min O(log n) nhờ sift up và sift down
20. Làm sao tìm k phần tử lớn nhất trong mảng n phần tử? Bạn chọn cấu trúc dữ liệu nào và độ phức tạp ra sao?
   - Giữ một min-heap kích thước k, duyệt từng phần tử và thay gốc nếu phần tử mới lớn hơn
   - Time O(n log k), space O(k)
   - Tốt hơn sắp xếp toàn bộ O(n log n) khi k nhỏ so với n
21. BFS và DFS khác nhau thế nào về cách duyệt, cấu trúc dữ liệu dùng và độ phức tạp?
   - BFS duyệt theo từng tầng bằng queue; DFS đi sâu bằng stack hoặc đệ quy
   - Cả hai O(V + E) khi dùng adjacency list
   - BFS tìm đường ngắn nhất theo số cạnh khi không trọng số; DFS hợp cho cycle và topological sort
22. Làm sao phát hiện chu trình trong đồ thị có hướng bằng DFS?
   - Đánh dấu ba trạng thái: chưa thăm, đang trong đường đi hiện tại, đã xong
   - Gặp lại một đỉnh đang trong đường đi hiện tại nghĩa là có back edge, tức là có chu trình
   - Độ phức tạp O(V + E)
23. Cho mảng đã sắp xếp, tìm hai số có tổng bằng target. Giải bằng kỹ thuật two pointers thế nào?
   - Đặt một con trỏ ở đầu và một ở cuối mảng
   - Tổng nhỏ hơn target thì tăng con trỏ trái, lớn hơn thì giảm con trỏ phải
   - Time O(n), space O(1)
24. Tìm chuỗi con dài nhất không có ký tự lặp trong một chuỗi bằng sliding window như thế nào?
   - Duy trì cửa sổ [left, right] chứa các ký tự khác nhau, mở rộng right từng bước
   - Gặp ký tự lặp thì dịch left đến khi cửa sổ hợp lệ; dùng set hoặc map theo dõi
   - Mỗi con trỏ chỉ đi một lần nên time O(n)
25. So sánh recursion và iteration: ưu nhược điểm và khi nào bạn chọn cách nào?
   - Đệ quy gọn, tự nhiên với cây, đồ thị, divide and conquer
   - Mỗi lời gọi tốn một stack frame nên space O(độ sâu) và có thể gây stack overflow
   - Có thể chuyển sang vòng lặp với stack tường minh hoặc dùng tail recursion nếu ngôn ngữ tối ưu
26. Collision trong hash table xảy ra khi nào và có những cách xử lý nào?
   - Hai key khác nhau cho cùng chỉ số bucket
   - Chaining: mỗi bucket giữ một danh sách; open addressing: tìm ô trống khác bằng probing
   - Load factor quá cao thì resize và rehash để giữ trung bình O(1)
27. Cần lưu dữ liệu theo key. Khi nào bạn chọn hash map, khi nào chọn balanced BST như TreeMap?
   - Hash map: lookup trung bình O(1) nhưng không có thứ tự key
   - Balanced BST: mọi thao tác O(log n), duyệt theo thứ tự key, tìm theo khoảng, tìm phần tử kế tiếp
   - Chỉ cần tra cứu chính xác thì chọn hash map; cần thứ tự hoặc range query thì chọn BST
28. Bạn cần cài đặt tính năng undo và redo cho một trình soạn thảo. Dùng cấu trúc dữ liệu nào và vận hành ra sao?
   - Dùng hai stack: undo stack và redo stack
   - Undo lấy thao tác từ undo stack, đảo ngược nó rồi đẩy sang redo stack, mỗi thao tác O(1)
   - Có thao tác mới thì phải xóa sạch redo stack
29. Trộn k danh sách đã sắp xếp thành một danh sách sắp xếp. Cách làm hiệu quả và độ phức tạp là gì?
   - Dùng min-heap chứa phần tử đầu của mỗi danh sách
   - Lấy min ra, rồi đẩy phần tử kế tiếp của cùng danh sách đó vào heap
   - Time O(N log k) với N là tổng số phần tử, space O(k)
30. Tìm lowest common ancestor (LCA) của hai node trong một BST thì làm thế nào?
   - Từ gốc: cả hai key nhỏ hơn node thì đi trái, cả hai lớn hơn thì đi phải
   - Node đầu tiên mà hai key nằm hai phía, hoặc trùng một key, chính là LCA
   - Time O(h), space O(1) nếu làm bằng vòng lặp
### Khó

31. Làm sao nhận biết một bài toán nên giải bằng dynamic programming, và memoization khác tabulation ở đâu?
   - Có overlapping subproblems và optimal substructure
   - Memoization: đệ quy top-down kèm cache kết quả; tabulation: bottom-up điền bảng theo thứ tự phụ thuộc
   - Cả hai tránh tính lại; thời gian thường bằng số state nhân chi phí mỗi transition
32. Bài toán coin change: tìm số đồng xu ít nhất để đổi một số tiền. Hãy định nghĩa state, transition và độ phức tạp. Tại sao greedy có thể sai?
   - dp[a] là số xu ít nhất đổi a; dp[a] = min(dp[a - c] + 1) với mọi mệnh giá c
   - Time O(amount x số mệnh giá), space O(amount)
   - Greedy chọn đồng lớn nhất có thể sai, ví dụ mệnh giá 1, 3, 4 với số tiền 6
33. Giải thích bài toán 0/1 knapsack bằng dynamic programming: state, độ phức tạp và cách giảm bộ nhớ.
   - dp[i][w] là giá trị lớn nhất dùng i món đầu với sức chứa w; mỗi món chọn hoặc bỏ
   - Time O(n x W), pseudo-polynomial vì phụ thuộc giá trị W chứ không chỉ số bit của input
   - Dùng mảng một chiều O(W), duyệt w từ lớn xuống nhỏ để không dùng một món hai lần
34. Tìm độ dài longest common subsequence của hai chuỗi bằng dynamic programming như thế nào?
   - dp[i][j] là LCS của i ký tự đầu chuỗi A và j ký tự đầu chuỗi B
   - Ký tự giống nhau thì dp[i][j] = dp[i-1][j-1] + 1, ngược lại lấy max của hai ô lân cận
   - Time O(m x n); space O(m x n), giảm còn O(min(m, n)) nếu chỉ cần độ dài
35. Dijkstra tìm đường đi ngắn nhất như thế nào, độ phức tạp ra sao và nó có giới hạn gì?
   - Greedy: luôn lấy đỉnh chưa chốt có khoảng cách nhỏ nhất từ priority queue rồi relax các cạnh kề
   - Dùng binary heap thì O((V + E) log V)
   - Không đúng khi có cạnh trọng số âm
36. Khi đồ thị có cạnh trọng số âm, bạn dùng thuật toán nào để tìm đường ngắn nhất và nó phát hiện chu trình âm ra sao?
   - Dùng Bellman-Ford: relax tất cả các cạnh V - 1 lần
   - Time O(V x E), chậm hơn Dijkstra
   - Nếu vòng relax thứ V vẫn cải thiện được khoảng cách thì có chu trình âm
37. Topological sort là gì? Khi nào dùng và làm thế nào để phát hiện không thể sắp xếp được?
   - Sắp đỉnh của DAG sao cho mọi cạnh u tới v thì u đứng trước v, như thứ tự build
   - Kahn: lặp lại việc lấy đỉnh có in-degree 0, hoặc dùng DFS theo thứ tự hoàn thành; O(V + E)
   - Nếu số đỉnh xử lý được ít hơn V thì đồ thị có chu trình
38. Union-find (disjoint set) là gì và hai tối ưu path compression, union by rank có tác dụng gì?
   - Quản lý các tập rời nhau với find (tìm đại diện) và union (gộp tập)
   - Path compression nối thẳng node tới gốc; union by rank gắn cây thấp vào cây cao
   - Kết hợp cả hai, mỗi thao tác amortized O(alpha(n)), gần như hằng số
39. So sánh Kruskal và Prim khi tìm minimum spanning tree: cách làm và độ phức tạp.
   - Kruskal: sắp xếp cạnh tăng dần, thêm cạnh nếu không tạo chu trình, kiểm tra bằng union-find
   - Kruskal O(E log E), tương đương O(E log V)
   - Prim: mở rộng cây từ một đỉnh bằng priority queue chọn cạnh nhẹ nhất, O(E log V) với binary heap
40. Trie là gì? Dùng nó cho autocomplete thì ưu và nhược điểm so với hash table ra sao?
   - Cây mà mỗi cạnh là một ký tự; các từ chung tiền tố dùng chung đường đi
   - Insert và search tốn O(L) với L là độ dài từ; tìm mọi từ theo tiền tố hiệu quả
   - Hash table không hỗ trợ tìm theo tiền tố; trie tốn nhiều bộ nhớ hơn do nhiều node
41. Amortized analysis là gì? Giải thích vì sao append vào dynamic array là amortized O(1) dù có lúc phải resize.
   - Amortized là chi phí trung bình mỗi thao tác trên cả chuỗi thao tác, không phải xác suất
   - Khi đầy thì cấp phát mảng gấp đôi và copy, một lần đó tốn O(n)
   - Tổng n lần append là O(n) vì các lần copy tạo chuỗi hình học, nên mỗi lần O(1) amortized
42. Thiết kế một LRU cache với get và put đều O(1). Bạn kết hợp những cấu trúc dữ liệu nào?
   - Hash map ánh xạ key tới node để truy cập O(1)
   - Doubly linked list giữ thứ tự dùng gần đây; mỗi lần get hoặc put đưa node lên đầu
   - Khi vượt dung lượng thì xóa node ở đuôi và xóa key tương ứng khỏi map
43. Cần sắp xếp một file 100 GB trong khi máy chỉ có 8 GB RAM. Bạn làm thế nào?
   - External merge sort: chia file thành các chunk vừa RAM, sắp xếp từng chunk rồi ghi ra đĩa
   - Trộn k chunk bằng k-way merge dùng min-heap, đọc theo buffer từng phần
   - Chi phí chủ yếu là disk I/O, nên giảm số lượt đọc ghi bằng chunk lớn và fan-in lớn
44. Crawler cần kiểm tra nhanh một URL đã thăm chưa trong hàng tỷ URL mà RAM hạn chế. Bạn đề xuất gì và đánh đổi ra sao?
   - Dùng Bloom filter: bit array với k hash function, thêm và kiểm tra O(k)
   - Không bao giờ false negative nhưng có thể false positive; tỷ lệ phụ thuộc kích thước bit array
   - Tiết kiệm bộ nhớ hơn nhiều so với hash set; bản chuẩn không xóa được phần tử
45. Làm sao tính median của một luồng số liên tục đến, mỗi lần thêm số mới vẫn lấy được median nhanh?
   - Dùng hai heap: max-heap cho nửa nhỏ và min-heap cho nửa lớn
   - Giữ hai heap cân bằng, chênh lệch kích thước tối đa 1
   - Thêm số O(log n), lấy median O(1) từ gốc của hai heap

## System Design (45 câu)

### Dễ

1. Mô hình client-server hoạt động như thế nào? Cho ví dụ trong một hệ thống tuyển dụng.
   - Client gửi request, server xử lý và trả response
   - Server giữ dữ liệu và logic, client lo giao diện
   - Ví dụ: trình duyệt của recruiter gọi API lấy danh sách ứng viên
2. REST API và WebSocket khác nhau ở điểm nào? Khi nào bạn chọn WebSocket?
   - REST là request-response, mỗi lần client phải chủ động hỏi
   - WebSocket giữ kết nối hai chiều, server đẩy dữ liệu bất cứ lúc nào
   - Dùng WebSocket cho chat, thông báo realtime, phỏng vấn trực tiếp
3. Horizontal scaling và vertical scaling khác nhau thế nào?
   - Vertical: nâng cấu hình một máy (CPU, RAM), có giới hạn phần cứng
   - Horizontal: thêm nhiều máy, cần load balancer và thiết kế stateless
   - Horizontal chịu lỗi tốt hơn nhưng phức tạp hơn
4. Load balancer dùng để làm gì? Kể tên một vài thuật toán phân phối request.
   - Phân phối request đến nhiều server, tránh quá tải một máy
   - Loại bỏ server hỏng nhờ health check
   - Thuật toán: round robin, least connections, IP hash
5. Cache là gì và vì sao nó giúp hệ thống nhanh hơn?
   - Lưu tạm dữ liệu hay đọc ở nơi truy cập nhanh như memory
   - Giảm số lần truy vấn database và giảm latency
   - Đánh đổi: dữ liệu có thể cũ so với nguồn gốc
6. CDN là gì và khi nào nên dùng?
   - Mạng các server phân tán địa lý, lưu bản sao nội dung tĩnh gần người dùng
   - Giảm latency và giảm tải cho origin server
   - Phù hợp với ảnh, JS, CSS, video; ít hợp với dữ liệu thay đổi liên tục theo người dùng
7. Khi nào bạn chọn SQL, khi nào chọn NoSQL?
   - SQL phù hợp dữ liệu có quan hệ, cần transaction và ràng buộc
   - NoSQL phù hợp schema linh hoạt, khối lượng ghi lớn, scale ngang dễ
   - Chọn theo mô hình truy cập dữ liệu, không theo xu hướng
8. Server stateless nghĩa là gì và vì sao nó dễ scale?
   - Server không lưu trạng thái phiên giữa các request
   - Request nào cũng có thể vào server nào, nên thêm máy dễ
   - Trạng thái đẩy ra database, Redis hoặc token phía client
9. Database index là gì? Nó giúp gì và có cái giá nào?
   - Cấu trúc dữ liệu (thường B-tree) giúp tìm bản ghi nhanh không cần quét toàn bảng
   - Tăng tốc đọc, đặc biệt với WHERE và JOIN
   - Làm chậm ghi và tốn thêm dung lượng
10. Latency và throughput khác nhau thế nào?
   - Latency là thời gian xử lý một request
   - Throughput là số request xử lý được trong một đơn vị thời gian
   - Hai chỉ số có thể đánh đổi nhau, ví dụ batching tăng throughput nhưng tăng latency
11. Monolith và microservices khác nhau ở điểm nào? Khi nào nên bắt đầu bằng monolith?
   - Monolith là một khối deploy, đơn giản, dễ debug
   - Microservices tách dịch vụ độc lập, scale và deploy riêng nhưng thêm độ phức tạp vận hành
   - Team nhỏ hoặc sản phẩm mới nên bắt đầu bằng monolith có module rõ ràng
12. Reverse proxy là gì và nó thường làm những việc gì?
   - Đứng trước server, nhận request thay cho server thật
   - Làm SSL termination, load balancing, caching, nén
   - Che giấu server nội bộ, tăng bảo mật
13. TTL trong cache là gì? Chọn TTL quá ngắn hoặc quá dài thì có vấn đề gì?
   - TTL là thời gian sống của một bản ghi cache trước khi hết hạn
   - Quá ngắn: cache miss nhiều, ít tác dụng
   - Quá dài: dữ liệu cũ (stale) kéo dài
14. Single point of failure là gì? Làm sao tránh nó?
   - Thành phần mà hỏng thì cả hệ thống ngừng
   - Thêm dự phòng (redundancy): nhiều instance, replica, failover
   - Dùng health check và tự động chuyển sang bản dự phòng
15. Kể vài HTTP status code thường gặp và ý nghĩa của chúng trong thiết kế REST API.
   - 2xx thành công: 200, 201 tạo mới
   - 4xx lỗi phía client: 400, 401, 403, 404, 429
   - 5xx lỗi phía server: 500, 503
### Trung bình

16. Có những chiến lược cache invalidation nào? Ưu nhược điểm của từng cách?
   - TTL: đơn giản nhưng có thể trả dữ liệu cũ tới khi hết hạn
   - Xóa hoặc cập nhật cache khi ghi (write-through, event-based): nhất quán hơn nhưng phức tạp
   - Cần chọn theo mức chấp nhận dữ liệu cũ của từng loại dữ liệu
17. So sánh cache-aside và write-through.
   - Cache-aside: ứng dụng đọc cache, miss thì đọc DB rồi nạp lại cache
   - Write-through: ghi qua cache, đồng thời ghi DB, cache luôn mới
   - Cache-aside dễ dùng, write-through tốn ghi hơn nhưng giảm miss
18. Cache stampede là gì và cách giảm thiểu?
   - Nhiều request cùng miss khi một key nóng hết hạn, dồn vào DB
   - Dùng lock hoặc request coalescing để chỉ một request nạp lại
   - TTL ngẫu nhiên (jitter) hoặc làm mới trước khi hết hạn
19. So sánh token bucket và fixed window cho rate limiting.
   - Fixed window đếm request theo khung thời gian cố định, dễ nhưng bị burst ở ranh giới khung
   - Token bucket nạp token đều, cho phép burst có kiểm soát
   - Token bucket mượt hơn, cần lưu số token và thời điểm nạp
20. Rate limiting nên đặt ở đâu và theo khóa nào để chạy đúng khi có nhiều server?
   - Đặt ở API gateway hoặc middleware trước ứng dụng
   - Khóa theo user, API key hoặc IP tùy mục đích
   - Bộ đếm dùng chung như Redis, thao tác nguyên tử, và trả 429 kèm Retry-After
21. Vì sao dùng message queue? Giải thích sự khác nhau giữa at-most-once và at-least-once delivery.
   - Queue tách producer và consumer, làm đệm khi tải tăng đột biến
   - At-most-once: có thể mất message, không trùng
   - At-least-once: không mất nhưng có thể trùng, nên consumer cần idempotent
22. Khi gọi một dịch vụ bên ngoài bị lỗi tạm thời, bạn thiết kế retry thế nào?
   - Retry có giới hạn số lần với exponential backoff
   - Thêm jitter để tránh các client retry cùng lúc
   - Chỉ retry lỗi tạm thời, và thao tác phải idempotent
23. Dead letter queue là gì và dùng khi nào?
   - Hàng đợi chứa message xử lý thất bại sau số lần retry tối đa
   - Tránh message lỗi chặn hoặc lặp vô hạn trong hàng đợi chính
   - Có cảnh báo và quy trình xem lại, sửa rồi đưa xử lý lại
24. Idempotency key là gì? Áp dụng cho API thanh toán hoặc tạo đơn thế nào?
   - Client gửi một key duy nhất cho mỗi thao tác
   - Server lưu key kèm kết quả, request lặp lại thì trả lại kết quả cũ
   - Giúp retry an toàn, không tạo bản ghi hoặc thu tiền hai lần
25. Database replication kiểu leader-follower hoạt động thế nào? Replication lag gây vấn đề gì?
   - Ghi vào leader, follower sao chép và phục vụ đọc
   - Tăng khả năng đọc và dự phòng khi leader hỏng
   - Lag khiến đọc từ follower thấy dữ liệu cũ, ví dụ vừa ghi xong đọc không thấy
26. So sánh offset pagination và cursor pagination.
   - Offset đơn giản nhưng chậm khi offset lớn và lệch khi dữ liệu thay đổi
   - Cursor dùng khóa của bản ghi cuối, ổn định và nhanh với bảng lớn
   - Cursor khó nhảy tới trang bất kỳ
27. Authentication bằng JWT access token và refresh token hoạt động thế nào?
   - Access token ngắn hạn gửi kèm mỗi request, server verify chữ ký
   - Refresh token dài hạn dùng để lấy access token mới
   - Cần cách thu hồi refresh token và lưu token an toàn phía client
28. So sánh session-based authentication và token-based authentication.
   - Session lưu trạng thái ở server, dễ thu hồi nhưng cần store dùng chung
   - Token tự chứa thông tin, server không cần lưu, hợp với stateless và nhiều service
   - Token khó thu hồi trước hạn, nên cần thời hạn ngắn hoặc blocklist
29. Người dùng upload CV và hệ thống cần phân tích bằng AI mất vài chục giây. Bạn thiết kế luồng xử lý nền thế nào?
   - API lưu file, đẩy job vào queue và trả 202 kèm job id
   - Worker xử lý riêng, có retry và lưu trạng thái job
   - Client theo dõi bằng polling hoặc WebSocket
30. Optimistic locking và pessimistic locking khác nhau thế nào? Khi nào dùng cái nào?
   - Pessimistic khóa bản ghi khi đọc, chặn người khác ghi
   - Optimistic dùng version, ghi thất bại nếu version đã đổi rồi retry
   - Optimistic hợp khi xung đột hiếm; pessimistic hợp khi xung đột thường xuyên
### Khó

31. Giải thích định lý CAP. Khi có network partition, hệ thống phải chọn gì?
   - Consistency, Availability, Partition tolerance: khi có partition chỉ giữ được C hoặc A
   - Chọn C: từ chối một số request để đảm bảo dữ liệu đúng
   - Chọn A: vẫn phục vụ nhưng có thể trả dữ liệu cũ, sau đó hòa giải
32. Strong consistency và eventual consistency khác nhau thế nào? Cho ví dụ mỗi loại.
   - Strong: mọi lần đọc thấy lần ghi mới nhất, đổi lại latency cao hơn
   - Eventual: các replica hội tụ sau một thời gian, đọc có thể cũ
   - Ví dụ strong: số dư tài khoản; eventual: số lượt xem, feed
33. Quorum read/write trong hệ thống nhiều replica hoạt động thế nào? Điều kiện nào đảm bảo đọc thấy dữ liệu mới nhất?
   - N replica, ghi cần W xác nhận, đọc hỏi R replica
   - Nếu R + W > N thì tập đọc và tập ghi giao nhau
   - Chỉnh R và W để đánh đổi giữa latency, availability và consistency
34. Chọn shard key cho bảng ứng viên của một hệ thống ATS nhiều khách hàng: bạn cân nhắc những gì?
   - Phân phối đều dữ liệu và tải, tránh shard quá nóng
   - Phù hợp mẫu truy vấn chính, ví dụ theo tenant hoặc công ty để tránh query chéo shard
   - Khó đổi shard key về sau nên phải tính trước
35. Hot spot trong sharding là gì và bạn xử lý thế nào?
   - Một shard hoặc key nhận tải quá lớn, như khách hàng lớn hoặc tin tuyển dụng viral
   - Thêm salt hoặc tách nhỏ key nóng ra nhiều shard
   - Dùng cache, rebalance shard hoặc giới hạn tải riêng cho key nóng
36. Consistent hashing giải quyết vấn đề gì so với hash modulo?
   - Hash modulo đổi N thì gần như mọi key phải chuyển chỗ
   - Consistent hashing đặt node và key trên vòng, thêm hoặc bớt node chỉ di chuyển một phần key
   - Virtual node giúp phân phối đều và cân tải
37. Saga pattern là gì? Giải thích choreography và orchestration.
   - Chuỗi giao dịch cục bộ, mỗi bước có hành động bù (compensation) khi lỗi
   - Choreography: các service phản ứng với event của nhau, không điều phối trung tâm
   - Orchestration: một orchestrator ra lệnh từng bước, dễ theo dõi hơn nhưng thêm thành phần trung tâm
38. Outbox pattern giải quyết vấn đề gì?
   - Vấn đề ghi DB và phát event không nằm trong cùng một transaction, dễ mất event
   - Ghi event vào bảng outbox cùng transaction với dữ liệu nghiệp vụ
   - Tiến trình riêng đọc outbox và publish, giao at-least-once nên consumer cần idempotent
39. Vì sao distributed transaction kiểu two-phase commit ít được dùng ở quy mô lớn? Thay bằng gì?
   - 2PC cần coordinator, khóa tài nguyên lâu, và coordinator hỏng sẽ chặn hệ thống
   - Giảm availability và latency tăng khi nhiều service
   - Thay bằng saga cùng nhất quán cuối cùng và idempotency
40. Thiết kế hệ thống gửi thông báo (email, push, in-app) cho hàng triệu người dùng. Các thành phần chính là gì?
   - API nhận yêu cầu rồi đẩy vào message queue, tách theo kênh
   - Worker riêng cho từng kênh, có retry, backoff và dead letter queue
   - Dedupe, tuân thủ preference của người dùng, rate limit theo provider
41. Thiết kế hệ thống chat: làm sao đảm bảo tin nhắn giao đúng thứ tự và không mất?
   - Gán sequence number hoặc timestamp có thứ tự theo từng cuộc hội thoại
   - Lưu tin nhắn bền vững trước, rồi mới đẩy qua WebSocket; client gửi ack
   - Client retry kèm message id để server dedupe, đồng bộ lại khi kết nối lại
42. Event-driven và request-driven (đồng bộ) khác nhau thế nào? Khi nào bạn chọn mỗi loại?
   - Request-driven: gọi trực tiếp, đơn giản, có kết quả ngay nhưng ghép nối chặt
   - Event-driven: tách rời, chịu tải tốt, thêm consumer dễ nhưng khó debug và là nhất quán cuối cùng
   - Chọn đồng bộ khi cần phản hồi ngay, event khi tác vụ nền hoặc nhiều bên quan tâm
43. Observability gồm những gì? Bạn theo dõi sức khỏe một hệ thống đang chạy production thế nào?
   - Ba trụ cột: logs, metrics, traces
   - Dùng correlation id và distributed tracing để lần theo request qua nhiều service
   - Đặt SLI, SLO và alert dựa trên triệu chứng như error rate, latency p99
44. Circuit breaker là gì? Cùng với timeout và bulkhead, chúng giúp tránh sự cố lan truyền ra sao?
   - Circuit breaker ngắt gọi dịch vụ đang lỗi, thử lại sau một khoảng để phục hồi
   - Timeout tránh chờ vô hạn; bulkhead cô lập tài nguyên theo dịch vụ
   - Kết hợp fallback hoặc degrade nhẹ nhàng để tránh cascading failure
45. Với Kafka hoặc hệ thống message có partition, thứ tự message được đảm bảo ở phạm vi nào và bạn thiết kế key thế nào?
   - Thứ tự chỉ đảm bảo trong một partition, không đảm bảo toàn topic
   - Chọn partition key theo thực thể cần thứ tự, ví dụ id ứng viên
   - Key lệch gây hot partition, và số consumer trong một nhóm bị giới hạn bởi số partition

