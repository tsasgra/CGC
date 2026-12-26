# GT1 - Chương 3 - Lý thuyết tuần 10 - Đạo hàm_ vi phân hàm hiều biến.pdf
- Course: Giải tích 1 (GT1)
- Chapter Folder: `chuong3`
- Total Pages: 3

<!-- PAGE 1 -->
### Trang 1

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
ĐẠO HÀM RIÊNG VÀ VI PHÂN CỦA HÀM NHIỀU BIẾN SỐ
I
Đạo hàm riêng
**Định nghĩa 1. u = f(x, y) xác định trên D ⊂R2, ta định nghĩa các đạo hàm riêng:**
f ′
x(x0; y0) = ∂
∂xf(x0; y0) = lim
∆x→0
f(x0 + ∆x, y0) −f(x0, y0)
∆x
f ′
y(x0; y0) = ∂
∂yf(x0; y0) = lim
∆y→0
f(x0, y0 + ∆y) −f(x0; y0)
∆y
Khi cần tính đạo hàm riêng của hàm sốtheo biến sốnào, xem như hàm sốchỉphụthuộc vào biến đó, các
biến còn lại là các hằng sốvà áp dụng các quy tắc đạo hàm như hàm sốmột biến số.
Chú ý 1. Hàm f xác định bởi một biểu thức và có các đạo hàm riêng được tính như sau:
f ′
x(x0; y0) = d
dxf(x, y0)|x=x0
f ′
y(x0; y0) = d
dyf(x0, y)|y=y0
**Bài tập 1. Tính các đạo hàm riêng của các hàm sốsau**
z = ln (x +
p
x2 + y2)
a)
z = y2 sin x
y
b)
z = arctan
s
x2 −y2
x2 + y2
c)
z = xy3 (x > 0)
d)
u = xyz (x, y, z > 0)
e)
u = e
x2+y2+z2
f)
Lời giải:
z′
x =
x +
p
x2 + y2

1 +
x
x2 + y2

z′
y =
y
p
x2 + y2(x +
p
x2 + y2)
a)
z′
x = y cos x
y
z′
y = 2y sin x
y + y2 cos x
y .−x
y2 = 2y sin x
y −x cos x
y
b)
z′
x =
1 + x2 −y2
x2 + y2
.
2x(x2 + y2) −(x2 −y2).2x
(x2 + y2)2
s
x2 −y2
x2 + y2
=
4xy2
4x2p
x4 −y4 =
y
x
p
x4 −y4
z′
y =
1 + x2 −y2
x2 + y2
.
−2y(x2 + y2) −2y(x2 −y2)
(x2 + y2)2
s
x2 −y2
x2 + y2
=
−y3
x2p
x4 −y4
c)

<!-- PAGE 2 -->
### Trang 2

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
z′
x = y3xy3−1
z′
y = xy3.3y2 ln x
d)
u′
x = yzxyz−1
u′
y = xyz ln x.zyz−1
u′
z = xyz ln xyz ln y
e)
u′
x =
−2x
(x2 + y2 + z2)2e
x2+y2+z2
u′
y =
−2y
(x2 + y2 + z2)2e
x2+y2+z2
u′
z =
−2z
(x2 + y2 + z2)2e
x2+y2+z2
f)
II
Vi phân toàn phần
**Định nghĩa 2. f(x, y) xác định trên D ⊂R2**
- Nếu hàm sốf(x, y) khảvi tại (x0, y0) thì f(x, y) liên tục tại (x0, y0). Ngược lại nếu f(x, y) không liên
tục tại (x0, y0) thì hàm sốf(x, y) không khảvi tại (x0, y0)
- Đối với hàm sốmột biến số, sựtồn tại đạo hàm tại điểm x0 tương đương với sựkhảvi của nó tại điểm
x0. Nhưng đối với hàm nhiều biến số, sựtồn tại của đạo hàm riêng tại M0 là chưa đủđểf khảvi tại M0
- Nếu hàm sốf(x, y) có các đạo hàm riêng trong lân cận của M0 và nếu các đạo hàm riêng đó liên tục
tại M0 thì f(x, y) khảvi tại M0 thì:
dz = f ′
xdx + f ′
ydy
III
Đạo hàm của hàm sốhợp
Cho hàm f : B ⊂R2 →R, ϕ : D ⊂R2 →B
(x, y)
ϕ−→(u(x, y), v(x, y))
f−→f(u(x, y), v(x, y))
Hàm f có đạo hàm riêng liên tục trên B, còn u, v có các đạo hàm riêng liên tục trên D thì f ◦ϕ có các
đạo hàm riêng và:
∂
∂x(f ◦ϕ) = ∂f
∂u.∂u
∂x + ∂f
∂v .∂v
∂x
∂
∂y(f ◦ϕ) = ∂f
∂u.∂u
∂y + ∂f
∂v .∂v
∂y
IV
Đạo hàm của hàm ẩn
• Cho phương trình F(x, y) = 0 trong đó F : U →R là một hàm sốcó các đạo hàm riêng liên tục
trên tập mởU ⊂R2 và F ′
y(x0, y0)̸ = 0. Khi đó phương trình F(x, y) = 0 xác định một hàm sốẩn
y = y(x) trong một lân cận nào đó của x0 và có đạo hàm

<!-- PAGE 3 -->
### Trang 3

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
y′(x) = −F ′
x
F ′
y
• Tương tự, cho phương trình F(x, y, z) = 0 trong đó F : U →R là một hàm sốcó các đạo hàm
riêng liên tục trên tập mởU ⊂R3 và F ′
y(x0, y0, z0)̸ = 0. Khi đó phương trình F(x, y) = 0 xác
định một hàm sốẩn z = z(x, y) trong một lân cận nào đó của (x0, y0) và có đạo hàm
z′(x) = −F ′
x
F ′
z
, z′(y) = −F ′
y
F ′
z
V
Đạo hàm và vi phân cấp cao
• Nếu trong một lân cận U nào đó của điểm M0(x0, y0) hàm sốz = f(x, y) có các đạo hàm riêng
f ′′
xy, f ′′
yx và nếu các đạo hàm riêng ấy liên tục tại M0 thì f ′′
xy = f ′′
yx tại M0.
• Xét hàm sốz = f(x, y), vi phân toàn phần của nó dz = f ′
xdx + f ′
ydy, nếu tồn tại, cũng là một
hàm sốvới hai biến sốx, y. Vi phân toàn phần của dz, nếu tồn tại, được gọi là vi phân toàn phần
cấp hai của z và được kí hiệu là d2z. Ta có công thức:
d2z = f ′′
xxdx2 + 2f ′′
xydx2 + f ′′
yydy2
VI
**Công thức khai triển Taylor**
f(x, y) có đạo hàm riêng đến cấp (n + 1), liên tục trong lân cận nào đó của M0(x0, y0). Nếu M(x0 +
∆x, y0 + ∆y) cũng nằm trong lân cận đó thì ta có:
f(x0 + ∆x, y0 + ∆y) −f(x0, y0) =
df(x0, y0) + 1
2!d2f(x0, y0) + ... + 1
n!dnf(x0, y0) +
(n+1)!dn+1f(x0 + θ∆x, y0 + θ∆y), 0 < θ < 1
