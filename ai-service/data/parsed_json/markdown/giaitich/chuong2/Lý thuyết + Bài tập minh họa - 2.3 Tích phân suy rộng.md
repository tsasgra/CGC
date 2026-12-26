# Lý thuyết + Bài tập minh họa - 2.3 Tích phân suy rộng.pdf
- Course: Giải tích 1 (GT1)
- Chapter Folder: `chuong2`
- Total Pages: 5

<!-- PAGE 1 -->
### Trang 1

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
TÍCH PHÂN SUY RỘNG
I
Tích phân suy rộng loại 1
**Định nghĩa**
Giảsửf(x) là hàm sốxác định trên khoảng [a, +∞) và khảtích trên mọi đoạn hữu hạn [a, A], (a̸ = A <
+∞).
**Định nghĩa 1. Giới hạn của tích phân**
ˆ A
a
f(x)dx khi A →+∞được gọi là tích phân suy rộng của hàm
sốf(x) trên khoảng [a, +∞) và ký hiệu như sau
+∞
ˆ
a
f(x)dx =
lim
A→+∞
A
ˆ
a
f(x)dx
Nếu giới hạn này tồn tại hữu hạn ta nói tích phân suy rộng hội tụ.
Ngược lại, nếu không tồn tại giới hạn này hoặc giới hạn bằng vô cùng ta nói tích phân đó phân kỳ.
**Ví dụ1. Xét sựhội tụvà tính (trong trường hợp hội tụ) các tích phân sau:**
ˆ
−∞
xexdx
a)
+∞
ˆ
−∞
dx
(x2 + 1)2
b)
Hướng dẫn giải
Trước hết ta tính tích phân bất định:
ˆ
xexdx =
ˆ
xd(ex) = xex −
ˆ
exdx = xex −ex + C = (x −1)ex + C.
Suy ra:
ˆ
−∞
xexdx =
lim
A→−∞
ˆ
A
xexdx =
lim
A→−∞[(x −1)ex]

A
=
lim
A→−∞

−1 −(A −1)eA
= −1 + lim
A→−∞
1 −A
e−A
= (Lopitan) −1 + lim
A→−∞
−1
−e−A = −1 + 0 = −1
Do đó tích phân đã cho hội tụvà
ˆ
−∞
xexdx = −1
a)

<!-- PAGE 2 -->
### Trang 2

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
I =
+∞
ˆ
−∞
dx
(x2 + 1)2 =
+∞
ˆ
dx
(x2 + 1)2 +
ˆ
−∞
dx
(x2 + 1)2. Lần lượt thực hiện các phép tính:
+) Tính J =
+∞
ˆ
dx
(x2 + 1)2. Đặt x = tan t ⇒dx = (1+tan2 t)dt. Đổi cận:



x = 0 ⇒t = 0
x →+∞⇒t →
π
−
Tích phân trởthành:
J =
π/2
ˆ
(1 + tan2 t)dt
(1 + tan2 t)2 =
π/2
ˆ
cos2 tdt =
π/2
ˆ
cos 2t
+ 1

dt =
sin 2t
+ t

π
= π
4 .
+) Tính K =
ˆ
−∞
dx
(x2 + 1)2. Có thểtương tựnhư trên, hoặc có thểthực hiện phép biến đổi u = −x
đểchứng minnh J = K. Suy ra dx = −du. Đổi cận:



x = 0 ⇒u = 0
x →−∞⇒u = +∞
. Do đó:
K =
ˆ
+∞
−du
((−u)2 + 1)2 =
+∞
ˆ
du
(u2 + 1)2 = J = π
.
Vậy
+∞
ˆ
−∞
dx
(x2 + 1)2 = J + K = π
2 , điều này chứng tỏtích phân đã cho hội tụ.
b)
Các tiêu chuẩn hội tụ
**Định lý 1: Tiêu chuẩn so sánh**
1. Giảsửf(x) và g(x) khảtích trên mọi khoảng hữu hạn [a, b] với b > a và ta có bất đẳng thức:
0 ≤f(x) ≤g(x), ∀x ∈[a, +∞). Khi đó:
i) Nếu
+∞
ˆ
a
g(x)dx hội tụthì
+∞
ˆ
a
f(x)dx hội tụ;
ii) Nếu
+∞
ˆ
a
f(x)dx phân kỳthì
+∞
ˆ
a
g(x)dx phân kỳ.
2. Giảsửf(x) và g(x) là 2 hàm sốdương khảtích trên mọi đoạn hữu hạn [a, b] với b > a và lim
x→+∞
f(x)
g(x) =
k(0 < k < +∞). Khi đó,
+∞
ˆ
a
f(x)dx và
+∞
ˆ
a
g(x)dx cùng hội tụhoặc cùng phân kỳ.
**Định lý 2: Cho f và g là 2 hàm sốdương trên [a, +∞). Nếu f(x) và g(x) là các VCB hoặc VCL, và**
f(x) ∼g(x) khi x →+∞thì
+∞
ˆ
a
f(x)dx và
+∞
ˆ
a
g(x)dx cùng hội tụhoặc cùng phân kỳ.
HệquảCho f và g là 2 hàm sốdương trên [a, +∞). Khi đó:
1. Nếu lim
x→+∞
f(x)
g(x) = 0 và
+∞
ˆ
a
g(x)dx hội tụthì
+∞
ˆ
a
f(x)dx hội tụ.

<!-- PAGE 3 -->
### Trang 3

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
2. Nếu lim
x→+∞
f(x)
g(x) = +∞và
+∞
ˆ
a
g(x)dx phân kỳthì
+∞
ˆ
a
f(x)dx phân kỳ.
**Ví dụ2. Xét sựhội tụcủa các tích phân sau:**
+∞
ˆ
ln(1 + x)
x2
dx
a)
+∞
ˆ
dx
√
x + x3
b)
Hướng dẫn giải
Đặt f(x) = ln(1 + x)
x2
, g(x) =
x3/2 là các hàm dương, liên tục trên [1, +∞].
Xét giới hạn: lim
x→+∞
f(x)
g(x) = lim
x→+∞
ln(1 + x)
x2
x3/2
= lim
x→+∞
ln(1 + x)
√x
(Dạng ∞
∞)
(Dùng L’Hospital) = lim
x→+∞
1 + x
2√x
= lim
x→+∞
2√x
1 + x = lim
x→+∞
2√x
x
= 0.
Mà
+∞
ˆ
g(x)dx =
+∞
ˆ
x3/2dx hội tụtheo tiêu chuẩn so sánh ( vì α = 3
2 > 1)
⇒
+∞
ˆ
f(x)dx =
+∞
ˆ
ln(1 + x)
x2
hội tụtheo tiêu chuẩn so sánh.
a)
f(x) =
√
x + x3 > 0 liên tục trên [1, +∞].
Khi x →+∞thì
√
x + x3 ∼
√
x3, mà
+∞
ˆ
x3/2dx hội tụtheo tiêu chuẩn so sánh ( vì α = 3
2 > 1)
⇒
+∞
ˆ
f(x)dx =
+∞
ˆ
dx
√
x + x3 hội tụtheo tiêu chuẩn so sánh.
b)
II
Tích phân suy rộng loại 2
**Định nghĩa**
Giảsửf(x) là hàm sốxác định trên khoảng [a, b) và khảtích trên mọi đoạn [a, t] (t < b bất kỳ), và
lim
x→b f(x) = ∞. Điểm x = b được gọi là điểm bất thường (điểm kỳdị) của hàm sốf(x).
**Định nghĩa 2. Giới hạn của tích phân**
ˆ k
a
f(x)dx khi k →b−được gọi là tích phân suy rộng của hàm
sốf(x) trên khoảng [a, b) và ký hiệu như sau
b
ˆ
a
f(x)dx = lim
k→b
k
ˆ
a
f(x)dx

<!-- PAGE 4 -->
### Trang 4

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Nếu giới hạn này tồn tại hữu hạn ta nói tích phân suy rộng hội tụ.
Ngược lại, nếu không tồn tại giới hạn này hoặc giới hạn bằng vô cùng ta nói tích phân đó phân kỳ.
**Ví dụ3. Xét sựhội tụcủa tích phân sau:**
ˆ
dx
p
x(1 −x)
Hướng dẫn giải
I =
ˆ
dx
p
x(1 −x)
=
1/2
ˆ
dx
p
x(1 −x)
+
ˆ
1/2
dx
p
x(1 −x)
Trước hết ta đi tính nguyên hàm:
ˆ
dx
p
x(1 −x)
=
ˆ
dx
s1
2
−

x −1
2 = arcsin
x −1
+ C = arcsin (2x −1) + C.
J = lim
A→0+
1/2
ˆ
A
dx
p
x(1 −x)
= lim
A→0+(arcsin(2x −1)

1/2
A
= lim
A→0+(−arcsin(2A −1)) = π
2 .
K = lim
B→1−
B
ˆ
1/2
dx
p
x(1 −x)
= lim
B→1−(arcsin(2x −1)

B
1/2
= lim
B→1−arcsin(2B −1) = π
2 .
Do đó, I = J + K = π, điều này chứng tỏI hội tụ.
Các tiêu chuẩn hội tụ
**Định lý 1: Tiêu chuẩn so sánh**
1. Giảsửf(x) và g(x) khảtích trên [a, b) và có cùng b là điểm bất thường và ta có bất đẳng thức:
0 ≤f(x) ≤g(x), ∀x ∈[a, b). Khi đó:
i) Nếu
b
ˆ
a
g(x)dx hội tụthì
b
ˆ
a
f(x)dx hội tụ;
ii) Nếu
b
ˆ
a
f(x)dx phân kỳthì
b
ˆ
a
g(x)dx phân kỳ.
2. Giảsửf(x) và g(x) khảtích trên [a, b) và có cùng b là điểm bất thường và ta có lim
x→b
f(x)
g(x) = k(0 <
k < +∞). Khi đó,
b
ˆ
a
f(x)dx và
b
ˆ
a
g(x)dx cùng hội tụhoặc cùng phân kỳ.
**Định lý 2: Giảsửf(x) và g(x) khảtích trên [a, b) và có cùng b là điểm bất thường. Nếu f(x) và g(x)**
là các VCB hoặc VCL, và f(x) ∼g(x) khi x →b−thì
b
ˆ
a
f(x)dx và
b
ˆ
a
g(x)dx cùng hội tụhoặc cùng
phân kỳ.
HệquảCho f và g là 2 hàm sốdương trên [a, b). Khi đó:

<!-- PAGE 5 -->
### Trang 5

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
1. Nếu lim
x→b
f(x)
g(x) = 0 và
b
ˆ
a
g(x)dx hội tụthì
b
ˆ
a
f(x)dx hội tụ.
2. Nếu lim
x→b
f(x)
g(x) = +∞và
b
ˆ
a
g(x)dx phân kỳthì
b
ˆ
a
f(x)dx phân kỳ.
**Ví dụ4. Xét sựhội tụcủa các tích phân sau:**
ˆ
dx
tan x −x
a)
ˆ
√xdx
√
1 −x4dx
b)
Hướng dẫn giải
Nhận thấy: f(x) = tan x −x đồng biến trên (0, +∞) ⇒0 = f(0) < f(x) ≤f(1) < 2.
Tích phân đã cho là tích phân suy rộng có điểm bất thường là x = 0.
Khi x →0+, ta có:
tan x −x =

x + x3
3 + o(x3)

−x
∼3
x3.
Mặt khác
ˆ
x3dx phân kỳvì α = 3 /∈(0, 1) ⇒
ˆ
x3dx phân kỳ.
⇒
ˆ
dx
tan x −x phân kỳtheo tiêu chuẩn so sánh.
a)
Đặt f(x) =
√xdx
√
1 −x4 ≥0 liên tục trên [0, 1).
Điểm bất thường của tích phân suy rộng là x = 1.
Khi x →1−, ta có:
√x
√
1 −x4 =
√x
p
(1 −x)(1 + x + x2 + x3)
∼1
√
3.
(1 −x)1/2.
Ta lại có:
ˆ
√
3.
(1 −x)1/2dx hội tụ(do α = 1
2 ∈(0, 1))
⇒
ˆ
√xdx
√
1 −x4dx hội tụtheo tiêu chuẩn so sánh.
b)
