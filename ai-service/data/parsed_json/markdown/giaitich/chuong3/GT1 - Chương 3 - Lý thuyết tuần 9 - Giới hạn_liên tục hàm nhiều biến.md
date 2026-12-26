# GT1 - Chương 3 - Lý thuyết tuần 9 - Giới hạn_liên tục hàm nhiều biến.pdf
- Course: Giải tích 1 (GT1)
- Chapter Folder: `chuong3`
- Total Pages: 2

<!-- PAGE 1 -->
### Trang 1

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
GIỚI HẠN VÀ TÍNH LIÊN TỤC CỦA HÀM SỐNHIỀU BIẾN SỐ
I
Giới hạn hàm sốnhiều biến số
**Định nghĩa 1. Cho hàm sốz = f(x, y) xác định trong lân cận V nào đó của điểm M0(x0, y0), có thểtrừ**
ra điểm M0(x0, y0). Ta bảo hàm sốf(x, y) có giới hạn là l ∈R khi M(x, y) dần đến M0(x0; y0) khi và
chỉkhi mọi dãy điểm Mn(xn; yn) thuộc V , khác M0(x0; y0) ta đều có lim
n→∞f(xn, yn) = l
Theo định nghĩa trên, muốn chứng minh sựtồn tại của giới hạn của hàm sốnhiều biến sốlà việc rất khó
khăn vì phải chỉra lim
n→∞f(xn, yn) = l với mọi dãy sốxn →x0, yn →y0. Trong thực hành muốn tìm giới
hạn của hàm sốnhiều biến số, phương pháp chứng minh chủyếu là đánh giá hàm số, dùng nguyên lý
giới hạn kẹp đểđưa vềgiới hạn của hàm sốmột biến số.
Với chiều ngược lại, muốn chứng minh sựkhông tồn tại giới hạn của hàm sốnhiều biến số, ta chỉcần chỉ
ra sựtồn tại hai dãy xn →x0, yn →y0 vàx′
n →x0, y′
n →y0 sao cho:
lim
n→∞f(xn, yn)̸ = lim
n→∞f(x′
n, y′
n)
hoặc chỉra tồn tại hai quá trình (x, y) →(x0, y0) khác nhau mà f(x, y) tiến tới hai giới hạn khác nhau.
**Bài tập 1. Tìm các giới hạn (nếu có) của các hàm sốsau**
a)
lim
(x,y)→(0,0)
x2
x2 + y2
b)
lim
(x,y)→(0,0)
xy3
x2 + y6
c)
lim
(x,y)→(0,0) x + y sin 1
x
d)
lim
(x,y)→(0,0)
x4
x2 + y2
e)
lim
(x,y)→(0,0)
sin(x + y2)
ln(1 + x2 + y)
Hướng dẫn giải:
a) Ta xét trường hợp (x, y) →(0, 0) theo phương của đường thẳng y = kx, khi đó:
lim
(x,y)→(0,0)
x2
x2 + y2 =
lim
(x,y)→(0,0)
x2
x2 + k2x2 =
1 + k2
Do đó khi (x, y) →(0, 0) theo các phương khác nhau với các giá trịk khác nhau thì hàm sốf(x, y)
cũng dần tới các giới hạn khác nhau. Vậy không tồn tại
lim
(x,y)→(0,0)
x2
x2 + y2.
b) Ta xét trường hợp (x, y) →(0, 0) theo đường cong x = ky3, khi đó:
lim
(x,y)→(0,0)
xy3
x2 + y6 =
lim
(x,y)→(0,0)
ky6
(1 + k2)y6 =
k
1 + k2

<!-- PAGE 2 -->
### Trang 2

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Do đó khi (x, y) →(0, 0) theo các đường cong khác nhau với các giá trịk khác nhau thì hàm số
f(x, y) cũng dần tới các giới hạn khác nhau. Vậy không tồn tại
lim
(x,y)→(0,0)
xy3
x2 + y6.
c) Ta có: 0 ≤|x + y sin 1
x| ≤|x| + |y sin 1
x| ≤|x| + |y|.
Do
lim
(x,y)→(0,0) |x| + |y| = 0. Theo nguyên lý giới hạn kẹp ta có:
lim
(x,y)→(0,0) x + y sin 1
x = 0
d) Ta có: 0 ≤
x4
x2 + y2 ≤x2
Do
lim
(x,y)→(0,0) x2 = 0. Theo nguyên lý giới hạn kẹp ta có:
lim
(x,y)→(0,0)
x4
x2 + y2 = 0
e)
lim
(x,y)→(0,0)
sin(x + y2)
ln(1 + x + y2)
Đặt t = x + y2. Khi (x, y) →(0, 0) thì t →0.
lim
(x,y)→(0,0)
sin(x + y2)
ln(1 + x + y2) = lim
t→0
sin t
ln(1 + t) = lim
t→0
t
t = 1
II
Tính liên tục của hàm sốnhiều biến số
Giảsửhàm sốf(M) xác định trong miền D, M0 là một điểm thuộc D. Ta nói rằng hàm sốf(M) liên
tục tại điểm M0 nếu
lim
M→M0 f(M) = f(M0)
Hàm sốf(M) được gọi là liên tục trong miền D nếu nó liên tục tại mọi điểm thuộc D.
**Bài tập 2. Tìm a để(0; 0) là điểm liên tục của hàm số: f(x, y) =**





x sin y −y sin x
x2 + y2
,
nếu (x, y)̸ = (0, 0)
a,
nếu (x, y) = (0, 0)
**Bài tập 3. Xét tính liên tục của hàm sốsau tại điểm (0,0) f(x, y) =**





x sin y
x2 + y2,
nếu (x, y)̸ = (0, 0)
0,
nếu (x, y) = (0, 0)
**Bài tập 4. Xét tính liên tục của hàm sốsau tại điểm (1,0) f(x, y) =**







y arctan
"x
y
2#
,
nếu y̸ = 0
0,
nếu y = 0
