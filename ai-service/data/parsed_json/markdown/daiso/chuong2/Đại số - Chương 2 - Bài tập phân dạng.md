# Đại số - Chương 2 - Bài tập phân dạng.pdf
- Course: Đại số (DS)
- Chapter Folder: `chuong2`
- Total Pages: 20

<!-- PAGE 1 -->
### Trang 1

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
BÀI TẬP LUYỆN TẬP MÔN ĐẠI SỐTUYẾN TÍNH
## CHƯƠNG II: MA TRẬN - ĐỊNH THỨC - HỆPHƯƠNG TRÌNH
## Bài 5 - Ma trận và các phép toán
5.1
Section 1 - Khái niệm ma trận. Giới thiệu vềcác loại ma trận. Hai ma trận
bằng nhau
5.2
Section 2 - Các phép toán trên ma trận.Một sốphép biến đổi sơ cấp trên ma trận
**Câu 1. Cho các ma trận: A =**


−3
−1
−2


,B =


−2


,C =

−1
−2

.
Trong các phép toán sau: BCT,A+BC,ATB−C,A(BC),(A+3B).CT phép toán nào thực hiện được.
Nếu thực hiện được cho biết kết quả.
[Hướng dẫn giải]
Chỉcó 2 phép toán có thểthực hiện được, đó là:
BCT =


−2


.


−1
−2


=




(A+3B).CT =


−4
−1


.


−1
−2


=




**Câu 2. Cho A =**

1
−1

,B =

−1

và E là ma trận đơn vịcấp 2
1. Tính F = A2 −3A
2. Tìm ma trận X thỏa mãn (A2 +5E)X = BT(3A−A2)
[Hướng dẫn giải]
1. F = A2 −3A =

−2
−3

−3

1
−1

=

−5
−5

= −5E
2. Ta có:
(A2 +5E)X = BT(3A−A2)

<!-- PAGE 2 -->
### Trang 2

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
⇔
(A2 +5E)X = BT.5E
⇔

3
−3

X = 5

−1


Đặt X =

a
b
c
d

⇔











3a+9c = −5
3b+9d = 5
−3a+6c = 0
−3b+6d = 5
⇒X =


−2
−1
−1


**Câu 3. Cho ma trận A =**


−2
−4
−5


và đa thức f(x) = 3x2 −2x+5. Tính f(A)
[Hướng dẫn giải]
Ta có:
A =


−2
−4
−5


⇒f(A) = 3A2 −2A+5
= 3


−2
−4
−5




−2
−4
−5


−2


−2
−4
−5


+5
= 3


−9
−3
−1


−2


−2
−4
−5


+5




=


−23
−13


**Câu 4. Tính An với**

<!-- PAGE 3 -->
### Trang 3

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
A =

cosa
−sina
sina
cosa


a)
A =


a
a
a


b)
[Hướng dẫn giải]
1. Ta có:
A =

cosa
−sina
sina
cosa

⇒A2 =

cos2a
−sin2a
sin2a
cos2a


Ta chứng minh quy nạp An =

cosna
−sinna
sinna
cosna

(1)
• Với n = 1 ⇒Biểu thức (1) đúng
• Giảsử(1) đúng với n, ta chứng minh (1) đúng với n+1
Xét
An+1 = AnA =

cosna
−sinna
sinna
cosna



cosa
−sina
sina
cosa


=

cos(n+1)a
−sin(n+1)a
sin(n+1)a
cos(n+1)a


⇒(1) đúng ∀n ∈N∗
Vậy An =

cosna
−sinna
sinna
cosna


2. Cách 1:
Ta có: A =


a
a
a


⇒A2 =


a2
2a
a2
2a
a2


⇒A3 = A2A =


a3
3a2
3a
a3
3a2
a3


Ta chứng minh quy nạp: An =


an
nan−1
n(n−1)
an−2
an
nan−1
an


(2) với n ∈N∗

<!-- PAGE 4 -->
### Trang 4

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
• Nhận thấy biểu thức (2) đúng với n = 1
• Giảsửbiểu thức (2) đúng đến n, ta chứng minh (1) đúng với n+1
Thật vậy,
An+1 = AnA =


an
nan−1
n(n−1)
an−2
an
nan−1
an




a
a
a


=


an+1
(n+1)an
(n+1)n
an−1
an+1
(n+1)an
an+1


thỏa mãn biểu thức (2)
⇒Giảthiết quy nạp là đúng
Vậy An =


an
nan−1
n(n−1)
an−2
an
nan−1
an


Cách 2:
Ta có:
A =


a
a
a


=


a
a
a


+




= a




+




= aI +B với I =




,B =





<!-- PAGE 5 -->
### Trang 5

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Ta có: In = 1,B2 =




,B3 =




Do đó Bn = 0 ∀n ≥3 và In = 1 ∀n ≥0
Ta có: A = aI +B
⇒An = (aI +B)n
= Ck
nBk(aI)n−k
= C0
n(aI)n +C1
nB(aI)n−1 +C2
nB2(aI)n−2
= an +nan−1B+ n(n−1)
B2an−2
= an +nan−1




+ n(n−1)
an−2




=


an
nan−1
n(n−1)
an−2
an
nan−1
an


**Câu 5. Tìm tất cảcác ma trận vuông cấp 2 thỏa mãn:**
X2 =

0


a)
X2 =

1


b)
[Hướng dẫn giải]
1. X2 =

0


Đặt X =

a
b
c
d

,
a, b, c, d ∈R
⇒X2 =

a2 +bc
ab+bd
ac+cd
cb+d2


X2 =

0

⇔

a2 +bc
ab+bd
ac+cd
cb+d2

=

0



<!-- PAGE 6 -->
### Trang 6

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
⇔











a2 +bc = 0
ab+bd = 0
ac+dc = 0
cb+d2 = 0
⇔


a = b = c = d = 0









c = −a2
b
d = −a
a,b ∈R tùy ý và b̸ = 0
Vậy ma trận cần tìm có dạng X =



0





a
b
−a2
b
−a


, a,b ∈R tùy ý và b̸ = 0
2. X2 =

1


Tương tựcâu a) ta có:
X2 =

1

⇔











a2 +bc = 1
ab+bd = 0
ac+dc = 0
cb+d2 = 1
⇔


(
a = d = 1
b = c = 0
(
a = d = −1
b = c = 0









c = 1−a2
b
d = −a
a,b ∈R tùy ý và b̸ = 0
Vậy ma trận cần tìm có dạng X =


±I2



a
b
1−a2
b
−a


, a,b ∈R tùy ý và b̸ = 0
**Câu 6.**
1. Chứng minh rằng ma trận A =

a
b
c
d

thỏa mãn phương trình: x2 −(a+d)x+ad −bc = 0.
2. Chứng minh với A là ma trận vuông cấp 2 thì Ak = O (k > 2) ⇔A2 = O.
[Hướng dẫn giải]

<!-- PAGE 7 -->
### Trang 7

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
1. Chứng minh rằng ma trận A =

a
b
c
d

thỏa mãn phương trình: x2 −(a+d)x+ad −bc = 0.
Ta có:
A2 −(a+d)A+(ad −bc)I2
=

a2 +bc
ab+bd
ac+cd
cb+d2

−(a+d)

a
b
c
d

+(ad −bc)

1


=

a2 +bc
ab+bd
ac+cd
cb+d2

−

a2 +ad
ab+bd
ac+cd
ad +d2

+

ad −bc
ad −bc


= O
Vậy A thỏa mãn phương trình đã cho.
2. Chứng minh với A là ma trận vuông cấp 2 thì Ak = O (k > 2) ⇔A2 = O.
• (⇐)
A2 = O ⇒Ak = O ∀k > 2.
• (⇒)
Nhận xét |A| = ad −bc và |Ak| = |A|k, từgiảthiết Ak = O (k > 2) và ý a) ta được:
A2 −(a+d)A+|A|I2 = O ⇒A2 −(a+d)A+0·I2 = O ⇒A2 −(a+d)A = O
⇒

a+d = 0 ⇒A2 = O
a+d̸ = 0 ⇒Ak−2  A2 −(a+d)A

= O ⇒Ak −(a+d)Ak−1 = O ⇒Ak−1 = O
⇒

a+d = 0 ⇒A2 = O (đpcm)
a+d̸ = 0 ⇒Ak−1 = O, trường hợp này ta chứng minh quy nạp đểdẫn tới A2 = O
Vậy ta có điều phải chứng minh.

<!-- PAGE 8 -->
### Trang 8

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
## Bài 6 - Định thức
6.1
Section 1 - Khái niệm định thức của ma trận vuông. Công thức khai triển đểtính định thức.
6.2
Section 2 - Một sốtính chất của định thức. Kết hợp khai triển và biến đổi sơ cấp đểtính định
thức
**Câu 7. Không khai triển định thức mà dùng các tính chất của định thức đểchứng minh:**

a1 +b1x
a1 −b1x
c1
a2 +b2x
a2 −b2x
c2
a3 +b3x
a3 −b3x
c3

= −2x

a1
b1
c1
a2
b2
c2
a3
b3
c3

a)

a
bc
b
ac
c
ab

=

a
a2
b
b2
c
c2

b)
[Hướng dẫn giải]
1.

a1 +b1x
a1 −b1x
c1
a2 +b2x
a2 −b2x
c2
a3 +b3x
a3 −b3x
c3

=

a1
a1 −b1x
c1
a2
a2 −b2x
c2
a3
a3 −b3x
c3

+

b1x
a1 −b1x
c1
b2x
a2 −b2x
c2
b3x
a3 −b3x
c3

=

a1
a1
c1
a2
a2
c2
a3
a3
c3

+

a1
−b1x
c1
a2
−b2x
c2
a3
−b3x
c3

+

b1x
a1
c1
b2x
a2
c2
b3x
a3
c3

+

b1x
−b1x
c1
b2x
−b2x
c2
b3x
−b3x
c3

= 0+

a1
−b1x
c1
a2
−b2x
c2
a3
−b3x
c3

−

a1
b1x
c1
a2
b2x
c2
a3
b3x
c3

+0 = −2x

a1
b1
c1
a2
b2
c2
a3
b3
c3

2. Từ

a
bc
b
ac
c
ab

ta nhân cột 2 với (a+b+c) cộng vào cột 3 được:

a
bc
b
ac
c
ab

=

a
a2 +ab+bc+ca
b
b2 +ab+bc+ca
c
c2 +ab+bc+ca

=

a
a2
b
b2
c
c2

+

a
ab+bc+ca
b
ab+bc+ca
c
ab+bc+ca

=

a
a2
b
b2
c
c2

<!-- PAGE 9 -->
### Trang 9

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Đẳng thức được chứng minh.
**Câu 8. Tính các định thức sau:**
1. A =


−1
−1
−1
−1


2. B =


a+b
ab
a2 +b2
b+c
bc
b2 +c2
c+a
ca
c2 +a2


3. D =

2−x2
9−x2

[Hướng dẫn giải]
1. Biến đổi sơ cấp ma trận
A =


−1
−1
−1
−1


→


−1
−7
−11
−14
−26
−14
−26


→


−1
−7
−11
−4
−4


Định thức của A là det(A) = 1.(−7).(−4).(−4) = −112
2. Ta có: det((a+b+c)B) = (a+b+c).

a+b
ab
a2 +b2
b+c
bc
b2 +c2
c+a
ca
c2 +a2

=

(a+b)(a+b+c)
ab
a2 +b2
(b+c)(a+b+c)
bc
b2 +c2
(c+a)(a+b+c)
ca
c2 +a2

=

(a+b)2 +c(a+b)
ab
a2 +b2
(b+c)2 +a(b+c)
bc
b2 +c2
(c+a)2 +b(c+a)
ca
c2 +a2

=

(a+b)2 +c(a+b)−2ab−a2 −b2
ab
a2 +b2
(b+c)2 +a(b+c)−2bc−b2 −c2
bc
b2 +c2
(c+a)2 +b(c+a)−2ca−c2 −a2
ca
c2 +a2

= (ab+bc+ca)

ab
a2 +b2
bc
b2 +c2
ca
c2 +a2

= (ab+bc+ca)·(bc3 −ac3 +ca3 −ba3 +ab3 −cb3)
3. Ta có:
det(D) =

2−x2
9−x2

=

1−x2
4−x2

<!-- PAGE 10 -->
### Trang 10

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
=

1−x2
−3
−1
4−x2

=

1−x2
−3
−1
4−x2

= −3(1−x2)(4−x2)
**Câu 9.**
1. Chứng minh nếu A là ma trận phản xứng cấp n lẻthì det(A) = 0
2. Cho A là ma trận vuông cấp 2019. Chứng minh det(A−AT) = 0
[Hướng dẫn giải]
1. Ta có: A là ma trận phản xứng nên A = −AT
Do đó: det(A) = det(AT) = (−1)n det(A) = −det(A) (vì n lẻ)
Vậy det(A) = 0
2. Ta có (A−AT)T = AT −A = −(A−AT). Do đó (A−AT) là ma trận phản xứng cấp n lẻ.
Vậy det(A−AT) = 0

<!-- PAGE 11 -->
### Trang 11

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
## Bài 7 - Ma trận nghịch đảo
7.1
Section 1 - Định nghĩa, tính chất của ma trận nghịch đảo. Điều kiện đểma trận khảnghịch
**Câu 10. Tìm a đểma trận A =**


a+1
−1
a
a+1
a−1
a−1


khảnghịch
[Hướng dẫn giải]
+) Đểma trận A khảnghịch ⇔det(A)̸ = 0
+) Ta có:
det(A) =

a+1
−1
a
a+1
a−1
a−1

⇔det(A) = a2 −1
+) Đểdet(A)̸ = 0 ⇔a2 −1̸ = 0 ⇔a̸ = 1 hoặc a̸ = −1
Vậy khi a ∈R/{−1,1} thì ma trận A khảnghịch
**Câu 11. Chứng minh rằng ma trận A vuông cấp n thỏa mãn akAk + ak−1Ak−1 + ··· + a1A + a0E =**
0,(a0̸ = 0) thì A là ma trận khảnghịch
[Huớng dẫn giải]
+) Ta có: akAk +ak−1Ak−1 +···+a1A+a0E = 0
⇔akAk +ak−1Ak−1 +···+a1A = −a0E(1)
+) Lấy định thức 2 vếcủa (1) ta có: det(akAk +ak−1Ak−1 +···+a1A) = det(−a0E)
⇔det(A).det(akAk−1 +ak−1Ak−2 +···+a1) = (−a0)n
+) Vì a0̸ = 0 →det(A).det(akAk−1 +ak−1Ak−2 +···+a1)̸ = 0 do đó det(A)̸ = 0
Vậy ma trận A khảnghịch
7.2
Section 2 - Cách tìm ma trận nghịch đảo (phương pháp cơ bản)
**Câu 12. Tìm ma trận nghịch đảo của các ma trận sau:**
A =

3


a)
B =


−4
−3
−5


b)
[Hướng dẫn giải]

<!-- PAGE 12 -->
### Trang 12

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
1. A =

3

⇒A−1 =
det(A).CT = 1
1.

7
−4
−5

=

7
−4
−5


2. B =


−4
−3
−5


⇒B−1 =
det(B).CT = 1
−3.


−21
−12
−1
−1


=


−2
−11
−1
−7
−1


7.3
Section 3 - Cách tìm ma trận nghịch đảo bằng cách giải phương trình ma trận và phương
pháp biến đổi sơ cấp
**Câu 13.**
A =

3


a)
B =


−4
−3
−5


b)
C =


−a
−a
−a


c)
[Hướng dẫn giải]
Chúng ta sẽsửdụng phương pháp Gauss-Jordan
C =


−a
−a
−a


(L3+aL4→L3)
−−−−−−−−→


−a
−a
a


(L2+aL3→L2)
−−−−−−−−→


−a
a
a2
a


(L1+aL2→L1)
−−−−−−−−→


a
a2
a3
a
a2
a



<!-- PAGE 13 -->
### Trang 13

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
⇒C−1 =


a
a2
a3
a
a2
a


.

<!-- PAGE 14 -->
### Trang 14

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
## Bài 8 - Hạng của ma trận
8.1
Section 1 - Khái niệm hạng. Ma trận bậc thang và các tính chất
**Câu 14. Tìm hạng của ma trận A =**


−1
−1
−1
−1


[Hướng dẫn giải]
Ta có det(A) = −12̸ = 0 nên rank(A) = 4
8.2
Section 2 - Phương pháp tìm hạng của ma trận
**Câu 15. Tìm hạng của ma trận B =**


−5
−7
−8
−5
−1
−6


[Hướng dẫn giải]
B =


−5
−7
−8
−5
−1
−6


→


−5
−4
−3
−8
−12


→


−5
−4


Do đó rank(B) = 2.
**Câu 16. Tìm m đểhạng của ma trận A =**


−1
−1
m


bằng 2
[Hướng dẫn giải]

<!-- PAGE 15 -->
### Trang 15

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
A =


−1
−1
m


L2+L1→L2
−−−−−−→
L3−L1→L3


−1
m−2


L3−L2→L3
−−−−−−→


−1
m−5


Vậy r(A) = 2 khi và chỉkhi m = 5.

<!-- PAGE 16 -->
### Trang 16

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
## Bài 9 - Hệphương trình tuyến tính
9.1
Section 1 - Dạng tổng quát, dạng ma trận của HPT tuyến tính. Tính giải được của HPT tuyến
tính. Định lý Kronecker-Capelli
9.2
Section 2 - Các phương pháp giải HPTTT (hệCrammer; giải hệdựa vào MT nghịch đảo;
phương pháp Gauss-Jordan)
**Câu 17. Cho A =**


−1
−1


; B =


−1


; C =

2

.
Tìm ma trận X thoản mãn AX +B = CT
[Hướng dẫn giải]
Ta có: AX +B = CT ⇔AX = CT −B ⇔




−


−1


=




= D
Mà det(A) =

−1
−1

= 28̸ = 0
Khi đó: X = A−1.(CT −B) ⇔X = A−1.D ⇔


−1
−1


−1
.




=


−1


**Câu 18. Giải hệphương trình sau**
a)







3x1 −5x2 +2x3 +4x4 = 2
7x1 −4x2 +x3 +3x4 = 5
5x1 +7x2 −4x3 −6x4 = 3
b)











3x1 −x2 +3x3 = 1
−4x1 +2x2 +x3 = 3
−2x1 +x2 +4x3 = 4
10x1 −5x2 −6x3 = −10
c)











2x1 +3x2 +4x3 = 1
3x1 −x2 +x3 = 2
5x1 +2x2 +5x3 = 3
x1 −4x2 −3x3 = 1
[Hướng dẫn giải]
1. Ta có : ¯A =


−5
−4
−4
−6


3H3−5H1→H3
−−−−−−−−→
3H2−7H1→H2


−5
−11
−19
−22
−38
−1



<!-- PAGE 17 -->
### Trang 17

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
H3−2H2→H3
−−−−−−−→


−5
−11
−19
−3


Vì r(A)̸ = r( ¯A) ⇒hệphương trình vô nghiệm
2. Ta có : ¯A =


−1
−4
−2
−5
−6
−10


3H4−10H1→H4
−−−−−−−−−−−−−−−−−−−−→
3H2+4H1→H2
|
3H3+2H1→H3


−1
−5
−6
−10


2H4+5H1→H4
−−−−−−−−→
2H3−H2→H3


−1
−21
−15


H4+H1→H4
−−−−−−−→


−1


Vì r(A) = r( ¯A) = 3 ⇒hệphương trình có nghiệm duy nhất (x1,x2,x3) = (0; 8
7; 5
7)
3. Ta có : ¯A =


−1
−4
−3


2H4−H1→H4
−−−−−−−−−−−−−−−−−−−−→
2H2−3H1→H2
|
2H3−5H1→H3


−11
−10
−11
−10
−11
−10


H4−H2→H4
−−−−−−−→
H3−H2→H3


−11
−10


Vì r(A) = r( ¯A) = 2 < 3 ⇒Hệphương trình có vô sốnghiệm
Đặt: x2 = t Khi đó ta có:







2x1 +3x2 +4x3 = 1
−11x2 −10x3 = 1
x2 = t
⇔









x1 = 7+7t
x2 = t
x3 = −11t −1
Vậy (x1,x2,x3) = (7+7t
10 ;t; −11t −1
)

<!-- PAGE 18 -->
### Trang 18

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
**Câu 19. Giải hệphương trình sau bằng phương pháp Gauss:**
1.











x+2y−z+3t = 12
2x+5y−z+11t = 49
3x+6y−4z+13t = 49
x+2y−2z+9t = 33
(GK 20171)
2.











x+2y+3z+4t = −4
3x+7y+11z+11t = −11
x+2y+4z+2t = −3
x+2y+2z+7t = −6
(GK 20151)
[Hướng dẫn giải ]
1. Ta có: ¯A = [A|B] =


−1
−1
−4
−2


→


−1
−1
−1


→


−1
−1


Vậy r(A) = r( ¯A) = 4. Do đó hệcó nghiệm duy nhất (x1,x2,x3,x4) = (−1,2,3,4).
2. Ta có: ¯A = [A|B] =


−4
−11
−3
−6


→


−4
−1
−2
−1
−2


→


−4
−1
−2
−1


Vậy r(A) = r( ¯A) = 4. Do đó hệcó nghiệm duy nhất (x1,x2,x3,x4) = (−1,2,−1,−1).
**Câu 20. Tìm m đểhệphương trình**







mx1 +2x2 −x3 = 3
x1 +mx2 +2x3 = 4
2x1 +3x2 +x3 = −m
có nghiệm duy nhất
[Hướng dẫn giải]
Xét ma trận ¯A =


m
−1
m
−m


H1↔H2
−−−−−→


m
m
−1
−m


H2=H2−mH1
−−−−−−−−→
H3=H3−2H1


m
2−m2
−1−2m
3−4m
3−2m
−3
−m−8


H2↔H3
−−−−−→


m
3−2m
−3
−m−8
2−m2
−1−2m
3−4m


H3=H3−2m+1
H2
−−−−−−−−−−→


m
3−2m
−3
−m−8
m2 −4m+3
2m2 +5m+17



<!-- PAGE 19 -->
### Trang 19

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Đểhệphương trình có nghiệm duy nhất thì r(A) = r( ¯A) = 3 ⇔m2 −4m+3
3̸
= 0 ⇔m̸ = 1 và m̸ = 3
**Câu 21. Cho hệphương trình**











x1 +2x2 −x3 +mx4 = 4
−x1 −x2 +3x3 +2x4 = k
2x1 −x2 −3x3 +(m−1)x4 = 3
x1 +x2 +x3 +2mx4 = 5
a) Giải hệphương trình khi m = 2,k = 5.
b) Tìm điều kiện đểhệcó nghiệm duy nhất.
c) Tìm điều kiện đểhệphương trình có vô sốnghiệm.
[Hướng dẫn giải]
1. Ta có:


−1
−1
−1
−1
−3


→


−1
−5
−1
−3
−5
−1


→


−1


→


−1
−14
−70


→











x4 = 5
x3 = −5
x2 = −1
x1 = −9
2. Ta có: [A|B] =


−1
m
−1
−1
k
−1
−3
m−1


→


−1
m+2
k +4
−5
−1
−m−1
−5
−1
4−m


→


−1
m+2
k +4
4m+9
5k +15
k +5


→


−1
m+2
k +4
4m+9
5k +15
18−16m
−15−11k


Đểhệcó nghiệm duy nhất thì det(A)̸ = 0 ⇔18−16m̸ = 0 ⇔m̸ = 9
3. Đểhệcó vô sốnghiệm thì
(
18−16m = 0
−15−11k = 0
⇔





m = 9
k = −15

<!-- PAGE 20 -->
### Trang 20

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
9.3
Section 3 - HPT tuyến tính thuần nhất
**Câu 22. Tìm a đểhệ**







(a+5)x+3y+(2a+1)z = 0
ax+(a−1)y+4z = 0
(a+5)+(a+2)y+5z = 0
có nghiệm không tầm thường.
[Hướng dẫn giải]
Ta có hệphương trình có dạng Ax = 0 với A =


a+5
2a+1
a
a−1
a+5
a+2


Vì vậy đểhệphương trình có nghiệm không tầm thường thì
det(A) = 0
⇔

a+5
2a+1
a
a−1
a+5
a+2

= 0
⇔a(a+1) = 0
Vậy với a = 0 hoặc a = −1 thì hệphương trình có nghiệm không tầm thường.
