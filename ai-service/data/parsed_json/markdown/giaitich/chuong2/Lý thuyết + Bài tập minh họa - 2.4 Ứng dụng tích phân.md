# Lý thuyết + Bài tập minh họa - 2.4 Ứng dụng tích phân.pdf
- Course: Giải tích 1 (GT1)
- Chapter Folder: `chuong2`
- Total Pages: 6

<!-- PAGE 1 -->
### Trang 1

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
TÍCH PHÂN XÁC ĐỊNH
I
Các tiêu chuẩn khảtích


f(x) liên tục trên [a, b]
f(x) bịchặn và có một sốđiểm gián đoạn trên [a, b]
f(x) bịchặn và đơn điệu trên [a, b]
⇒f(x) khảtích trên [a, b]
Nếu hàm f(x) khảtích trên [a, b], công thức liên hệdãy sốvới tích phân xác định:
lim
n→∞
b −a
n
"n−1
X
i=0
f

a + b −a
n
· i
#
=
b
ˆ
a
f(x)dx
**Ví dụ1. Dùng định nghĩa và cách tính tích phân xác định, tìm các giới hạn**
lim
n→∞
 1
nα +
nα + β +
nα + 2β + . . . +
nα + (n −1)β

, (α, β > 0)
Hướng dẫn giải
I = lim
n→∞
 1
nα +
nα + β +
nα + 2β + . . . +
nα + (n −1)β

= lim
n→∞
n−1
X
i=0
nα + iβ , (α, β > 0)
= lim
n→∞
n−1
X
i=0
α + i
nβ
· 1
n =
ˆ 1
α + βxdx =
 1
β ln |α + βx|

= 1
β ln(1 + β)
II
**Tính chất của tích phân xác định**
1. Tuyến tính:
b´
a
(αf(x) + βg(x))dx = α
b´
a
f(x)dx + β
b´
a
g(x)dx
2. Cộng tính:
b´
a
f(x)dx =
c´
a
f(x)dx +
b´
c
f(x)dx
3. f(x) ≥g(x)
∀x ∈[a, b] ⇒
b´
a
f(x)dx ≥
b´
a
g(x)dx
4. f(x) khảtích trên [a, b], m ≤f(x) ≤M
∀x ∈[a, b] ⇒∃µ ∈[m; M] :
b´
a
f(x)dx ≤µ(b −a)
5. f(x) và f(x)g(x) khảtích trên [a, b], m ≤f(x) ≤M
∀x ∈[a, b] và g(x) không đổi dấu trên
[a, b] ⇒∃µ ∈[m; M] :
b´
a
f(x)g(x)dx ≤µ
b´
a
g(x)dx

<!-- PAGE 2 -->
### Trang 2

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
III
Cách tính tích phân xác định
• Công thức Newton-Leibniz:



f(x) liên tục trên [a, b]
F(x) là nguyên hàm của f(x)
⇒
b´
a
f(x)dx = F(b) −F(a)
• Sửdụng công thức tích phân từng phần:
b´
a
udv = uv|b
a −
b´
a
vdu
• Sửdụng các phép đổi biến số
**Ví dụ2.**
Tính các tích phân sau:
e
ˆ
(x ln x)2dx
a)
3π/2
ˆ
dx
2 + cos x
b)
Hướng dẫn giải
a) Đặt I =
e
ˆ
(x ln x)2dx, Thực hiện tích phân từng phần:



u
= (ln x)2
dv
= x2dx
⇒





du = 2ln x
x dx
v = x3
→I = (ln x)2x3
3 |e
1 −
e
ˆ
3x2 ln xdx
Thực hiện tích phân từng phần:
e
ˆ
3x2 ln xdx = ln x2x3
9 |e
1 −
e
ˆ
9x2dx = 4
27e3 + 2
I = e3
3 −( 4
27e3 + 2
27) = 5
27e3 −2
b) I =
3π
ˆ
dx
cos x + 2dx =
π
ˆ
dx
cos x + 2dx +
3π
ˆ
π
dx
cos x + 2dx
Đặt u = tan x
2 ⇔x = arctan u →dx =
1 + u2du
Ta có: sin x =
2u
u2 + 1; cos x = 1 −u2
1 + u2
→I =
+∞
ˆ
1 + u2du
2 + 1 −u2
1 + u2
+
−1
ˆ
−∞
1 + u2
2 + 1 −u2
1 + u2
=
+∞
ˆ
3 + u2du +
−1
ˆ
−∞
3 + u2du
I = 2
√
3 arctan u
√
3|+∞
+ 2
√
3 arctan u
√
3|−1
−∞=
√
3 π + 2
√
9 π = 5
√
9 π

<!-- PAGE 3 -->
### Trang 3

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
**Ví dụ3. Tính các tích phân sau:**
e
ˆ
1/e
| ln x|(x + 1)dx
a)
e
ˆ
(x ln x)2dx
b)
3π/2
ˆ
dx
2 + cos x
c)
ˆ
sin2 x cos x
(1 + tan2 x)2dx
d)
ˆ
arcsin
r
x
x + 1
e)
π/2
ˆ
cosn x cos nxdx, n ∈N
f)
Hướng dẫn giải
a) I =
e
ˆ
1/e
| ln x|(x + 1)dx =
ˆ
1/e
| ln x|(x + 1)dx +
e
ˆ
| ln x|(x + 1)dx
Đặt I1 =
ˆ
1/e
| ln x|(x + 1)dx =
ˆ
1/e
−ln x(x + 1)dx
Đặt I2 =
e
ˆ
| ln x|(x + 1)dx =
e
ˆ
ln x(x + 1)dx
Khi đó I = I1 + I2. Sửdụng tích phân từng phần,ta có:
I1 = −ln x
x2
2 + x

1/e
+
ˆ
1/e
x
x2
2 + x

dx = −1
2e2 −1
e +
ˆ
1/e
x
2 + 1dx = 5
4 −3
4e2 −2
e
I2 = ln x
x2
2 + x

e
−
e
ˆ
x
x2
2 + x

dx = e2
4 + 5
⇒I = I1 + I2 = e2
4 −3
4e2 −2
e + 5
b) Đặt I =
e
ˆ
(x ln x)2dx, Thực hiện tích phân từng phần:



u
= (ln x)2
dv
= x2dx
⇒





du = 2ln x
x dx
v = x3
→I = (ln x)2x3
3 |e
1 −
e
ˆ
3x2 ln xdx
Thực hiện tích phân từng phần:
e
ˆ
3x2 ln xdx = ln x2x3
9 |e
1 −
e
ˆ
9x2dx = 4
27e3 + 2
I = e3
3 −( 4
27e3 + 2
27) = 5
27e3 −2

<!-- PAGE 4 -->
### Trang 4

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
c) I =
3π
ˆ
dx
cos x + 2 =
π
ˆ
dx
cos x + 2 +
3π
ˆ
π
dx
cos x + 2
Đặt u = tan x
2 ⇔x = 2 arctan u →dx =
1 + u2du
Ta có: sin x =
2u
u2 + 1; cos x = 1 −u2
1 + u2
→I =
+∞
ˆ
1 + u2du
2 + 1 −u2
1 + u2
+
−1
ˆ
−∞
1 + u2du
2 + 1 −u2
1 + u2
=
+∞
ˆ
3 + u2du +
−1
ˆ
−∞
3 + u2du
I = 2
√
3 arctan u
√
3|+∞
+ 2
√
3 arctan u
√
3|−1
−∞=
√
3 π + 2
√
9 π = 5
√
9 π
d) I =
ˆ
sin2 x cos x
(1 + tan2 x)2dx =
ˆ
sin x2 cos5 xdx =
ˆ
sin x2(1 −sin2 x)2 cos xdx
I =
ˆ
sin x2(1 −sin2 x)2d(sin x)
Đặt u = sin x →du = cos xdx. Đổi cận:



x = 0 →u = 0
x = 1 →u = sin 1
Tích phân trởthành:
I =
sin 1
ˆ
u2(1 −u2)2du =
sin 1
ˆ
(u6 −2u4 + u2)du = (u7
7 −2u5
5 + u3
3 )|sin 1
I = sin7 1
−2 sin5 1
+ sin3 1
.
e) I =
ˆ
arcsin
r
x
x + 1dx =
ˆ
arcsin
r
x
x + 1d(x + 1)
= (x + 1) arcsin
r
x
x + 1

−
ˆ
(x + 1)d

arcsin
r
x
x + 1

I = 4π
3 −
ˆ
(x + 1)
(x + 1)2
r
x
x + 1
r
1 −
x
x + 1
dx = 4π
3 −
ˆ
2√xdx = 4π
3 −(√x)

= 4π
3 −
√
f) Đặt In =
π
ˆ
cosn x. cos nxdx. Ta có: I0 =
π
ˆ
dx = π
2 . Xét n ∈N∗, ta có:
In =
π
ˆ
cosn−1 x. cos x cos(nx)dx =
π
ˆ
cosn−1 x.cos[(n −1)x] + cos[(n + 1)x]
dx

<!-- PAGE 5 -->
### Trang 5

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
= 1
π
ˆ
cosn−1 x. cos[(n + 1)x]dx + 1
2.
π
ˆ
cosn−1 x. cos[(n −1)x]dx
= 1
π
ˆ
cosn−1 x.[cos(nx) cos x −sin(nx) sin x]dx + 1
2In−1
= 1
2n
π
ˆ
[n cos(nx). cosn x + sin(nx).(−n sin x cosn−1 x)]dx + 1
2In−1
= 1
2n
π
ˆ
[(sin nx)′. cosn x + sin(nx).(cosn x)′]dx + 1
2In−1
= sin nx. cosn x
2n

π/2
+ 1
2In−1 = 0 + 1
2In−1 = 1
2In−1
Do đó :





I(0) = π
In = 1
2In−1, ∀n ∈N∗
⇒In =
π
2n+1, ∀n ∈N∗.
Tuy nhiên, khi tính tích phân xác định, trong một sốtrường hợp, việc tính nguyên hàm rất phức tạp, ta
cần khai thác tính chất đặc biệt của cận tích phân và tính chẵn, lẻ, tuần hoàn của hàm số.
**Ví dụ4. Chứng minh rằng nếu f(x) liên tục trên [0, 1] thì:**
π/2
ˆ
f(sin x)dx =
π/2
ˆ
f(cos x)dx
a)
π
ˆ
xf(sin x)dx =
π
ˆ
π
2 f(sin x)dx
b)
Áp dụng tính tích phân sau:
π
ˆ
x sin xdx
1 + cos2 x
Hướng dẫn giải
a) f(x) liên tục trên [0, 1] nên f(sin x) và f(cos x) khảtích trên [0, π
2 ].
Xét tích phân I =
π/2
ˆ
f(sin x)dx. Đổi biến t = π
2 −x ⇒dx = −dt.
Đổi cận: Khi x = 0 ⇒t = π
2 ; khi x = π
2 ⇒t = 0.Ta có:
I =
ˆ
π/2
f(sin(π
2 −t)).(−dt) =
π/2
ˆ
f(sin(π
2 −t))dt =
π/2
ˆ
f(cos t)dt.
Suy ra:
π/2
ˆ
f(sin x)dx =
π/2
ˆ
f(cos x)dx (dpcm).

<!-- PAGE 6 -->
### Trang 6

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
b) Xét J =
π
ˆ
xf(sin x)dx. Đặt x = π −t ⇒dx = −dt. Đổi cận:



x = 0 ⇒t = π
x = π ⇒t = 0
. Ta có:
J =
ˆ
π
(π −x)f(sin(π −t)).(−dt) =
π
ˆ
(π −t)f(sin(π −t)dt
=
π
ˆ
(π −t)f(sin t)dt =
π
ˆ
πf(sin t)dt −
π
ˆ
tf(sin t)dt
Tức là: J =
π
ˆ
πf(sin t)dt −J ⇒J = 1
π
ˆ
πf(sin t)dt = π
π
ˆ
f(sin t)dt.
⇒
π
ˆ
xf(sin x)dx =
π
ˆ
π
2 f(sin t)dt(dpcm)
Áp dụng tính tích phân sau:
π
ˆ
x sin xdx
1 + cos2 x
Áp dụng đẳng thức ởcâu b, với f(x) =
x
2 −x2 là hàm liên tục trên [0, 1].
⇒f(sin x) =
sin x
1 + cos2 x.Ta có:
π
ˆ
x sin xdx
1 + cos2 x =
π
ˆ
π
2 . sin xdx
1 + cos2 x = −π
π
ˆ
d(cos z)
1 + cos2 x = −π
2 arctan(cos x)

π
= π2
4 .
