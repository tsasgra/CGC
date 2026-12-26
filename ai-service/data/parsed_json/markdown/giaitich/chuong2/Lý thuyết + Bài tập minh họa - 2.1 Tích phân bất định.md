# Lý thuyết + Bài tập minh họa - 2.1 Tích phân bất định.pdf
- Course: Giải tích 1 (GT1)
- Chapter Folder: `chuong2`
- Total Pages: 6

<!-- PAGE 1 -->
### Trang 1

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
LÝ THUYẾT MÔN GIẢI TÍCH I
## CHƯƠNG II: PHÉP TÍNH TÍCH PHÂN HÀM MỘT BIẾN SỐ
## Bài 8 - Tích phân bất định
||
Section 1 - Một sốkhái niệm cơ bản
**Định nghĩa**
**Định nghĩa 1. Cho hàm sốf(x) xác định trên khoảng (a,b). Hàm sốF(x) được gọi là một nguyên**
hàm của hàm sốf(x) trên khoảng (a,b) nếu F′(x) = f(x),∀x ∈(a,b).
**Định lý 1. Nếu F(x) là một nguyên hàm của hàm sốf(x) trên khoảng (a,b), thì:**
a) Hàm sốF(x)+C cũng là một nguyên hàm của hàm sốf(x),
b) Ngược lại, mọi nguyên hàm của hàm sốf(x) đều viết được dưới dạng F(x) +C, trong đó C là
một hằng số.
**Định nghĩa 2. Tích phân bất định của một hàm sốf(x) là họcác nguyên hàm F(x)+C, với x ∈(a,b),**
trong đó F(x) là một nguyên hàm của hàm sốf(x) và C là một hằng sốbất kỳ. TPBĐ của hàm số
f(x) được ký hiệu là
ˆ
f(x)dx .
Cách tính tích phân
2.1
Các tính chất của tích phân bất định
Đểtính biểu thức trên ta có thểáp dụng hai tính chất của tích phân.
**Tính chất 1.**
Nếu hàm sốf(x) liên tục trên (a,b) thì tồn tại
ˆ
f(x)dx trên (a,b),
a)
ˆ
f(x)dx
′
= f(x)
b)
ˆ
F′(x)dx = F(x)+C
c)
ˆ
a f(x)dx = a
ˆ
f(x)dx, (a là hằng sốkhác 0)
d)
ˆ
[f(x)+g(x)]dx =
ˆ
f(x)dx+
ˆ
g(x)dx
e)

<!-- PAGE 2 -->
### Trang 2

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
**Tính chất 2. Nếu với α,β là hằng sốvà f(x) = αg(x)+βh(x) thì**
ˆ
f(x)dx = α
ˆ
g(x)dx+β
ˆ
h(x)dx
trong đó α,β là các hằng sốkhông đồng thời bằng 0.
**Tính chất 3. Tính bất biến của tích phân bất định.**
Nếu
ˆ
f(x)dx = F(x)+C với biến độc lập x thì với mọi hàm khảvi u, ta có
ˆ
f(u)du = F(u)+C
2.2
Các công tích phân thông dụng
**Công thức 1.**
1.
ˆ
xαdx =





xα
α +1 +C,α̸ = −1
ln|x|+C,α = −1
2.
ˆ
axdx =
ax
ln(a) +C,a > 0,a̸ = 1
3.
ˆ
sin(x)dx = −cos(x)+C
4.
ˆ
cos(x)dx = sin(x)+C
5.
ˆ
dx
cos2(x) = tan(x)+C
6.
ˆ
dx
sin2(x) = −cot(x)+C
7.
ˆ
dx
1+x2 = arctan(x)+C
8.
ˆ
dx
√
1−x2 = arcsin(x)+C
9.
ˆ
dx
a2 +x2 = 1
a arctan
x
a

+C
10.
ˆ
dx
√
a2 −x2 = arcsin
x
a

+C
11.
ˆ
dx
√
x2 +a
= ln
x+
p
x2 +a
+C
12.
ˆ p
x2 +adx = x
p
x2 +a+ a
2 ln
x+
p
x2 +a
+C

<!-- PAGE 3 -->
### Trang 3

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
13.
ˆ p
a2 −x2dx = x
p
a2 −x2 + a2
2 arcsin
x
a

+C
14.
ˆ
dx
sin(x) = ln
tan
x
+C
15.
ˆ
dx
cos(x) = ln
tan
x
2 + π
+C
16.
ˆ
tan(x)dx = −ln|cos(x)|+C
17.
ˆ
cot(x)dx = ln|sin(x)|+C
Các phương pháp tính tích phân
3.1
Phương pháp đổi biến
**Công thức 2. Phương pháp đổi biến t = u(x)**
Nếu f(x) = g[u(x)]u′(x) thì có thểđặt t = u(x),
ˆ
f(x)dx =
ˆ
g[u(x)]u′(x)dx =
ˆ
g(t)dt
Nếu hàm sốg(t) có nguyên hàm là hàm sốG(t) thì I = G[u(x)]+C.
**Ví dụ1. Tính I1 =**
ˆ
x
√
x2 +1
dx
[Hướng dẫn giải]
Đặt t =
p
x2 +1 →t2 = x2 +1 →tdt = xdx. Khi đó:
I1 =
ˆ tdt
t
=
ˆ
dt = t +C =
p
x2 +1+C
Vậy I1 =
p
x2 +1+C

<!-- PAGE 4 -->
### Trang 4

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
**Định lý 2. Xét tích phân I =**
ˆ
f(x)dx. Đểtính tích phân này, ta tìm cách chuyển sang tính tích
phân khác của một hàm sốkhác bằng một phép đổi biến x = ϕ(t) sao cho biểu thức dưới dấu tích
phân đối với biến t có thểtìm được nguyên hàm một cách đơn giản hơn.
**Công thức 3. Phương pháp đổi biến x = ϕ(t)**
ˆ
f(x)dx =
ˆ
f[ϕ(t)]ϕ′(t)dt
Nếu hàm sốg(t) = f[ϕ(t)]ϕ′(t) có nguyên hàm là hàm G(t), và t = h(x) là hàm sốngược của hàm
sốx = ϕ(t) thì
I =
ˆ
g(t)dt = G(t)+C = G[h(x)]+C
**Ví dụ2. Tính I2 =**
ˆ
(x2 +a2)2dx (a > 0)
[Hướng dẫn giải]
Đặt x = atan(t),−π
2 ≤t ≤π
2 .
→dx =
a
cos2(t)dt
Lại có : x2 +a2 = a2(tan2t +1) =
a2
cos2t
Do đó:
I2 = 1
a3
ˆ
cos2tdt = 1
2a3
ˆ
(1+cos2t)dt = 1
2a3(t +sint cost)+C
Do t = arctan x
a,sint cost = tan(t).cos2(t) =
tan(t)
tan2(t)+1 =
ax
x2 +a2.
Vậy
I2 = 1
2a3 arctan x
a + 1
2a2
x
x2 +a2 +C
Bên cạnh đó, ta có thểdùng phép đổi biến x = asinh(t).
3.2
Phương pháp tích phân từng phần
**Công thức 4. Với u,v là hai hàm khảvi liên tục của biến x, ta có công thức:**
ˆ
udv = uv−
ˆ
vdu
**Lưu ý 1. Thứtựchọn hàm sốu là:**
1. Hàm Logarit / Hàm lượng giác ngược
2. Hàm đa thức
3. Hàm lượng giác

<!-- PAGE 5 -->
### Trang 5

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
4. Hàm mũ
→Mẹo ghi nhớ: Nhất lô, nhì đa, tam lượng, tứmũ.
**Ví dụ3. Tính**
ˆ
(x2 +x)sinxdx.
[Hướng dẫn giải]
Đặt



u = x2 +x
dv = sin(x)dx
→



du = (2x+1)dx
v = −cosx
.Do đó
I = −(x2 +x)cosx+
ˆ
(2x+1)cosxdx
I = −(x2 +x)cosx+sinx+2
ˆ
xcosxdx
Ta xét: I1 =
ˆ
xcosxdx
Đặt



u1 = x
dv1 = cosxdx
→



du1 = dx
v1 = sinx
Do đó:
I1 = xsinx−
ˆ
sinxdx = xsinx+cosx+C
Nên ta có: I = −(x2 +x)cosx+2xsinx+2cosx+sinx+C
**Ví dụ4. Tính I =**
ˆ
e3x sin3xdx
[Hướng dẫn giải]
Đặt



u = sin3x
dv = e3xdx
→





du = 3cos(3x) dx
v = e3x
Do đó: I = 1
3 sin(3x)e3x −
ˆ e3x
3 .3cos(3x) dx = 1
3 sin(3x)e3x −
ˆ
e3x cos(3x) dx
Xét I1 =
ˆ
e3x cos(3x) dx
Đặt



u1 = cos3x
dv1 = e3xdx
→





du1 = −3sin(3x) dx
v = e3x
Ta có: I1 = 1
3 cos(3x)e3x +
ˆ
e3x sin(3x) dx = 1
3 cos(3x)e3x +I
Suy ra:

<!-- PAGE 6 -->
### Trang 6

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
I = 1
3 sin(3x)e3x −1
3 cos(3x)e3x −I
I = 1
6 sin(3x)e3x −1
6 cos(3x)e3x
