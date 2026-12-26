# Lý thuyết + Bài tập minh họa - 2.2 Tích phân xác định.pdf
- Course: Giải tích 1 (GT1)
- Chapter Folder: `chuong2`
- Total Pages: 8

<!-- PAGE 1 -->
### Trang 1

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
CÁC ỨNG DỤNG CỦA TÍCH PHÂN XÁC ĐỊNH
I
Tính diện tích hình phẳng
- Nếu D giới hạn bởi các đường









x = a, x = b
y = f1(x), y = f2(x)
f1(x), f2(x) ∈C[a; b]
thì
S(D) =
ˆ b
a
|f1(x) −f2(x)|dx
- Nếu D giới hạn bởi các đường









y = c, y = d
x = g1(y), x = g2(y)
g1(y), g2(y) ∈C[c; d]
thì
S(D) =
ˆ d
c
|g1(y) −g2(y)|dy
- Nếu D giới hạn bởi các đường









x = x(t), y = y(t)
x = a, x = b
y = 0
thì
S(D) =
ˆ t2
t1
|y(t)x′(t)|dx
trong đó giảthiết rằng phương trình x(t) = a, x(t) = b có nghiệm duy nhất lần lượt là t1, t2
- Nếu D giới hạn bởi các đường









r = r1(φ), r = r2(φ)
φ = a, φ = b
r1(φ), r2(φ) ∈C[a; b]
thì
S(D) = 1
ˆ b
a
|r2
2(φ) −r2
1(φ)|dφ
**Ví dụ1. Tính diện tích hình phẳng giới hạn bởi**
a) Parabol y = x2 + 4 và đường thẳng x −y + 4 = 0
b) Đường cong y = x3 và các đường y = x, y = 4x, (x ≥0)

<!-- PAGE 2 -->
### Trang 2

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
c) Đường tròn x2 + y2 = 2x và parabol y2 = x
d) Đường y2 = x2 −x4
Hướng dẫn giải
a) Phương trình hoành độgiao điểm của parabol và đường thẳng là:
x2 + 4 = x + 4 ⇔
"
x = 0
x = 1
. Hai đồthịcắt nhau tại các điểm (0, 4) và (1, 5).
⇒S =
ˆ 1
(x −x2)dx =
x2
2 −x3

= 1
b) Do tính chất đối xứng của hàm qua tâm O do các hàm đều là hàm lẻnên xét diện tích S1 là nửa
trên của đồthị(x ≥0).
Ta có:
S1 =
ˆ 2
(4x −x3)dx −
ˆ 1
(x −x3)dx
=

2x2 −x4

−
x2
2 −x4

= 15
Khi đó diện tích cần tìm là: S = 2S1 = 15
c) Do hàm sốcủa đồthịchẵn đối với y nên ta xét y ≥0.
Khi đó các phương trình trởthành: y =
√
2x −x2 và y = √x
Diện tích nửa trên của đồthịtạo với trục Ox là:
S1 = π
2 −
ˆ 1
√
2x −x2 −√x

dx
Xét tích phân: I =
ˆ 1
√
2x −x2dx =
ˆ 1
p
1 −(x −1)2dx.
Đặt x −1 = sin θ ⇒θ ∈
h
−π
2 , 0
i
Khi đó: I =
ˆ 0
−π
cos2 θdθ =
ˆ 0
−π
1 + cos 2θ
dθ =
x
2 + sin 2θ

−π
= π
Vậy S1 = π
2 −
π
4 −2
3x

= π
4 + 2
3 ⇒S = 2S1 = π
2 + 4
d) Điều kiện xác định: x2 −x4 ≥0 ⇔−1 ≤x ≤1

<!-- PAGE 3 -->
### Trang 3

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Do hàm đã cho chẵn đối với cảx và y nên ta xét miền đồthịởgóc phần tư thứnhất D được giới
hạn bởi:



0 ≤x ≤1
y =
√
x2 −x4
Đặt x = sin θ ⇒θ ∈
h
0, π
i
, ta có:
S(D) =
ˆ 1
√
x2 −x4dx =
ˆ 1
x
√
1 −x2dx
=
ˆ
π
sin θ cos2 θdθ = −
ˆ
π
cos2 θd cos θ
= −cos3 θ

π
= 1
II
Tính thểtích vật thể
- Nếu D được cắt bởi các lát vuông góc với Ox và xác định được diện tích thiết diện tại điểm x ∈[a; b]
là S(x) thì
V (D) =
ˆ b
a
S(x)dx
- Nếu D được cắt bởi các lát vuông góc với Oy và xác định được diện tích thiết diện tại điểm y ∈[c; d]
là S(y) thì
V (D) =
ˆ d
c
S(y)dy
- Nếu D là vật thểtròn xoay được tạo thành khi quay hình thang cong y = f(x), y = 0, a ≤x ≤
b, f(x) ∈C[a; b] quanh trục Ox thì
V (D) = π
ˆ b
a
f(x)2dx
- Nếu D là vật thểtròn xoay được tạo thành khi quay hình thang cong x = g(y), x = 0, c ≤y ≤d, g(y) ∈
C[c; d] quanh trục Oy thì
V (D) = π
ˆ d
c
g(y)2dy
- Nếu D là vật thểtròn xoay được tạo thành khi quay hình thang cong y = f(x), y = 0, a ≤x ≤
b, f(x) ∈C[a; b] quanh trục Oy thì
V (D) = 2π
ˆ b
a
x|f(x)|dx

<!-- PAGE 4 -->
### Trang 4

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
- Nếu D là vật thểtròn xoay được tạo thành khi quay hình thang cong x = g(y), x = 0, c ≤y ≤d, g(y) ∈
C[c; d] quanh trục Ox thì
V (D) = 2π
ˆ d
c
y|g(y)|dy
**Ví dụ2. Tính thểtích của vật thểlà phần chung của hai hình trụx2 + y2 ≤a2 và y2 + z2 ≤a2, a > 0**
Hướng dẫn giải
Do các hàm đều chẵn đối với x, y, z ⇒Vật thểđối xứng qua cảba trục tọa độDecartes.
Xét phần vật thểlà phần chung của hai hình trụcó lần lượt phương trình là x2 + y2 ≤a2 và y2 + z2 ≤a2
ởgóc phần tám thứnhất (như hình vẽ).
Xét mặt giao bởi hai hình trụcó phương trình x2 + y2 ≤a2 và y2 + z2 ≤a2. Suy ra:
x = z =
p
a2 −y2
Khi đó xét thiết diện tạo bởi mặt phẳng song song với trục Oy với phần vật thểđang xét, khi đó thiết diện
là một hình vuông có cạnh r =
p
a2 −y2. Do đó diện tích của thiết diện là:
S(y) = a2 −y2
Khi đó theo công thức tính thểtích vật thểứng với thiết diện ta có:
V ′ =
ˆ a
S(y)dy =
ˆ a
(a2 −y2)dy = (a2y −y3
3 )

a
= 2
3a3
Suy ra thểtích của vật thểcần tính là: V = 8V ′ = 16
3 a3
**Ví dụ3. Tính thểtích khối tròn xoay tạo nên khi quay hình giới hạn bởi các đường y = 2x−x2 và y = 0.**
a) Quanh trục Ox một vòng.
b) Quanh trục Oy một vòng.
Hướng dẫn giải
a) Phương trình hoành độgiao điểm của hai đường là:
2x −x2 = 0 ⇔
"
x = 0
x = 2
⇒V = π
ˆ 2
(2x −x2)2dx = π
ˆ 2
(x4 −4x3 + 4x2)dx = 16
15π
b) Thểtích của khối tròn xoay được tính theo công thức:
VOy = 2π
ˆ 2
xf(x)dx = 2π
ˆ 2
x(2x −x2)dx = 2π
2x3
3 −x4

= 8π

<!-- PAGE 5 -->
### Trang 5

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
III
Tính độdài đường cong
Các bước thiết lập công thức tính độdài đường cong:
Bước 1 (Vi phân): Chia đường cong thành những phần rất nhỏds.
ds =
p
(dx)2 + (dy)2
Bước 2 (Tích phân): Độdài đường cong S chính là tổng diện tích các phần rất nhỏởtrên:
S(C) =
ˆ
C
ds
- Nếu C giới hạn bởi các đường









a ≤x ≤b
y = f(x)
f(x) ∈C[a; b]
thì
s(C) =
ˆ b
a
p
1 + |f ′(x)|dx
- Nếu C giới hạn bởi các đường









c ≤y ≤d
x = g(y)
g(y) ∈C[c; d]
thì
s(C) =
ˆ d
c
p
1 + |g′(y)|dy
- Nếu C giới hạn bởi các đường



x = x(t), y = y(t)
t1 ≤t ≤t2
thì
s(C) =
ˆ t2
t1
p
[x′(t)]2 + [y′(t)]2dt
- Nếu C giới hạn bởi các đường



r = r(φ)
α ≤φ ≤β
thì
s(C) =
ˆ β
α
p
[r′(φ)]2 + [r(φ)]2φ

<!-- PAGE 6 -->
### Trang 6

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
**Ví dụ4. Tính độdài đường cong**
a) y = ln ex + 1
ex −1 khi x biến thiên từ1 đến 2
b)





x = a

cos t + ln tan t

y = a sin t
khi t biến thiên từπ
3 đến π
2 , (a > 0).
Hướng dẫn giải
a) y = ln ex + 1
ex −1 ⇒y′ =
ex
ex + 1 −
ex
ex −1 = −2ex
e2x −1
⇒y′2 + 1 =
4e2x
(e2x −1)2 + 1 = (e2x + 1)2
(e2x −1)2
Khi đó độdài đường cong cần tính là:
L =
ˆ 2
e2x + 1
e2x −1dx. Đặt t = e2x −1 ⇒dt = 2e2xdx = 2(t + 1)dx
Khi đó:
L =
ˆ e4−1
e2−1
t + 2
2t(t + 1)dt = 1
t −
2(t + 1)
=

ln t −1
2 ln(t + 1)

e4−1
e2−1
= (ln(e4 −1) −2) −(ln(e2 −1) −1)
= ln(e2 + 1) −1 = ln(e2 + 1
e
)
b) Ta có: x′(t) = a


sin t +
tan2 t
2 + 1
2 tan t


= a(−sin t +
sin t)
y′(t) = a cos t
⇒
p
x′2(t) + y′2(t) = a
r
sin2 t +
sin2 t −2t cos2 t
= a
r
sin2 t −1 = a| cot t|
Độdài đường cong:
L =
ˆ
π
π
a| cot t|dt = a
ˆ
π
π
d(sin t)
sin t
= a ln(sin t)

π
π
= a ln 2
√

<!-- PAGE 7 -->
### Trang 7

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
IV
Tính diện tích mặt tròn xoay
Cách thiết lập công thức từlược đồvi phân: Vi phân của diện tích mặt dS = 2π|f(x)|ds, với ds được
tính bởi:
ds =
p
(dx)2 + (dy)2
- Nếu S là mặt tròn xoay được tạo thành khi quay đường cong









a ≤x ≤b
y = f(x)
f(x) ∈C[a; b]
quanh trục Ox thì
S = 2π
ˆ b
a
|f(x)|
p
1 + |f ′(x)|dx
- Nếu S là mặt tròn xoay được tạo thành khi quay đường cong









c ≤y ≤d
x = g(y)
g(y) ∈C[c; d]
quanh trục Oy thì
S = 2π
ˆ d
c
|g(y)|
p
1 + |g′(y)|dy
**Ví dụ5. Tính diện tích mặt tròn xoay tạo nên khi quay các đường sau**
a) y = sin x, 0 ≤x ≤π
2 quay quanh trục Ox
b) y = 1
3(1 −x)3, 0 ≤x ≤1 quay quanh trục Ox
Hướng dẫn giải
Sửdụng công thức tính diện tích mặt tròn xoay:
S = 2π
ˆ b
a
f(x)
p
1 + f ′2(x)dx
a) S = 2π
ˆ π
sin x
√
1 + cos2 xdx
Đặt t = −cos x, (−1 ≤t ≤0) ⇒dt = sin xdx

<!-- PAGE 8 -->
### Trang 8

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Khi đó:
S = 2π
ˆ 0
−1
√
t2 + 1dt
= 2π
1
2t
√
t2 + 1 + 1
2 ln

t +
√
t2 + 1

−1
= π
√
2 −ln(
√
2 −1)

b) Ta có: y′ = −(1 −x)2 ⇒S = 2π
ˆ 1
3(1 −x)3p
1 + (x −1)4dx
Đặt t = (x −1)4 ⇒



0 ≤t ≤1
dt = 4(x −1)3dx
Khi đó:
S = π
ˆ 1
√
1 + tdt
= 2
π
6 (1 + t)
21
= π

√
2 −1

