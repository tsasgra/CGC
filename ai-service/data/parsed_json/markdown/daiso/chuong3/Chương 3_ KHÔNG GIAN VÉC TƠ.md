# Chương 3_ KHÔNG GIAN VÉC TƠ.pdf
- Course: Đại số (DS)
- Chapter Folder: `chuong3`
- Total Pages: 22

<!-- PAGE 1 -->
### Trang 1

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
GIẢI ĐỀCƯƠNG MÔN ĐẠI SỐTUYẾN TÍNH
NHÓM NGÀNH 1
## CHƯƠNG III: KHÔNG GIAN VECTOR
**Câu 1. Tập V với các phép toán sau đây có phải là một không gian vector không?**
a) V = {(x,y,z)|x,y,z ∈R} với các phép toán được xác định như sau:
(x,y,z)+(x′,y′,z′) = (x+x′,y+y′,z+z′)
k(x,y,z) = (|k|x,|k|y,|k|z)
b) V = {x = (x1,x2)|x1 > 0,x2 > 0)} ⊂R2
(x1,x2)+(y1,y2) = (x1y1,x2y2) và k(x1,x2) = (xk
1,xk
2) trong đó k là một sốbất kì.
[Hướng dẫn giải]
Gợi ý :
Kiểm tra 10 tiên đềcủa không gian vector, đặc biệt là tính đóng của hai phép toán. Chỉcần tìm 1 tiên
đềsai là kết luận được.
a) Xét k1 và k2 là hai sốthực trái dấu:
(k1 +k2)(x,y,z) = (|k1 +k2|x,|k1 +k2|y,|k1 +k2|z)
k1(x,y,z)+k2(x,y,z) = ((|k1|+|k2|)x,(|k1|+|k2|)y,(|k1|+|k2|)z)
Mà (|k1 +k2|x,|k1 +k2|y,|k1 +k2|z)̸ = ((|k1|+|k2|)x,(|k1|+|k2|)y,(|k1|+|k2|)z)
⇒(k1 +k2)(x,y,z)̸ = k1(x,y,z)+k2(x,y,z)
⇒V không là một không gian vector
b) V là một không gian vector vì ∀(x1,x2),(y1,y2),(z1,z2) ∈V;k,k1,k2 ∈R:
1. ((x1,x2)+(y1,y2))+(z1,z2) = (x1,x2)+((y1,y2)+(z1,z2)) = (x1y1z1,x2y2z2)
2. ∃θ = (1;1) : 0+(x1,x2) = (x1,x2)+0 = (x1,x2)
3. (x1,x2)+(y1,y2) = (y1,y2)+(x1,x2) = (x1y1,x2y2)
4. ∀(x1,x2) ∈V,∃( 1
x1
, 1
x2
) : (x1,x2)+( 1
x1
, 1
x2
) = (1,1) = 0
5. (k1 +k2)(x1,x2) = k1(x1,x2)+k2(x1 +x2) = (xk1+k2
,xk1+k2
)
6. k((x1,x2)+(y1,y2)) = k(x1,x2)+k(y1,y2) = (xk
1yk
1,xk
2yk
2)
7. k1(k2(x1,x2)) = k1k2(x1,x2) = (xk1k2
,yk1k2
)
8. 1(x1,x2) = (x1,x2)
**Câu 2. Chứng minh các tập hợp con của các không gian véc tơ quen thuộc sau là các không gian véc**
tơ con của chúng:
a) Tập E = {(x1,x2,x3) ∈R3|2x1 −5x2 +3x3 = 0}.
b) Tập các đa thức có hệsốbậc nhất bằng 0 (hệsốcủa x) của KGVT Pn[x].

<!-- PAGE 2 -->
### Trang 2

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
c) Tập các ma trận tam giác trên của tập các ma trận vuông cấp n.
d) Tập các ma trận đối xứng của tập các ma trận vuông cấp n.
e) Tập các ma trận phản xứng của tập các ma trận vuông cấp n (ai j = −aji).
Gợi ý :
Cần nắm vững các tiên đềđểmột tập thoảmãn một không gian vector con.
[Hướng dẫn giải]
a) Xét tập u1 = (x1,x2,x3) ∈E,u2 = (y1,y2,y3) ∈E
• u1 +u2 = (x1 +y1,x2 +y2,x3 +y3) ∈E (1)
Do 2(x1 +y1)−5(x2 +y2)+3(x3 +y3) = (2x1 −5x2 +3x3)+(2y1 +5y2 +3y3) = 0
• Với k ∈R thì ku1 ∈E (2) do k(2x1 −5x2 +3x3) = 0
Từ(1) và (2) suy ra E là không gian vector con của R3
b) Xét p1, p2 là hai đa thức có hệsốbằng 0
⇒





p1 + p2 có hệsốbậc nhất bằng 0
kp1 có hệsốbậc nhất bằng 0 ∀k ∈R
⇒Tập các đa thức có hệsốbậc nhất bằng 0 của Pn[x] là không gian vector con của Pn[x].
c) Xét:
An =


a11
a12
···
a1n
a22
···
a2n
...
...
...
...
···
ann


,
A′
n =


a′
a′
···
a′
1n
a′
···
a′
2n
...
...
...
...
···
a′
nn


là hai ma trận tam giác trên của ma trận vuông cấp n.
• An +A′
n =


a11 +a′
a12 +a′
···
a1n +a′
1n
a22 +a′22
···
a2n +a′
2n
...
...
...
...
···
ann +a′
nn


là ma trận tam giác trên (1)
• kAn =


ka11
ka12
···
ka1n
ka22
···
ka2n
...
...
...
...
···
kann


là ma trận tam giác trên ∀k ∈R (2)

<!-- PAGE 3 -->
### Trang 3

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Từ(1) và (2) suy ra tập các ma trận tam giác trên của tập các ma trận vuông cấp n là không gian
vector con.
d) Xét:
An =


a11
a12
···
a1n
a21
a22
···
a2n
...
...
...
...
an1
an2
···
ann


,
Bn =


b11
b12
···
b1n
b21
b22
···
b2n
...
...
...
...
bn1
bn2
···
bnn


Với





ai j
= a ji
bi j
= b ji
∀i̸ = j;i = 1,n; j = 1,n
⇒An,Bn là các ma trận đối xứng của tập các ma trận vuông cấp n.
• An +Bn =


a11 +b11
a12 +b12
···
a1n +b1n
a21 +b21
a22 +b22
···
a2n +b2n
...
...
...
...
an1 +nn1
an2 +bn2
···
ann +bnn


Do





aij
= a ji
bij
= b ji
nên aij +bij = a ji +bji,
∀i̸ = j,i = 1,n, j = 1,n
⇒An +Bn là ma trận đối xứng cấp n (1)
• kAn =


ka11
ka12
···
ka1n
ka21
ka22
···
ka2n
...
...
...
...
kan1
kan2
···
kann


Do aij = a ji ∀i̸ = j,i = 1,n, j = 1,n nên kai j = ka ji ∀i̸ = j,i = 1,n, j = 1,n
⇒kAn là ma trận đối xứng cấp n (2)
Từ(1) và (2) suy ra tập các ma trận đối xứng của tập các ma trận vuông cấp n là không gian vector
con.
e) Xét:

<!-- PAGE 4 -->
### Trang 4

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
An =


a11
a12
···
a1n
a21
a22
···
a2n
...
...
...
...
an1
an2
···
ann


,
Bn =


b11
b12
···
b1n
b21
b22
···
b2n
...
...
...
...
bn1
bn2
···
bnn


Với





ai j
= −aji
bi j
= −bji
∀i̸ = j;i = 1,n; j = 1,n
⇒An,Bn là các ma trận phản xứng của tập các ma trận vuông cấp n.
• An +Bn =


a11 +b11
a12 +b12
···
a1n +b1n
a21 +b21
a22 +b22
···
a2n +b2n
...
...
...
...
an1 +nn1
an2 +bn2
···
ann +bnn


Do





aij
= −aji
bij
= −bji
nên aij +bi j = −(aji +bji),
∀i̸ = j,i = 1,n, j = 1,n
⇒An +Bn là ma trận phản xứng cấp n (1)
• kAn =


ka11
ka12
···
ka1n
ka21
ka22
···
ka2n
...
...
...
...
kan1
kan2
···
kann


Do aij = −aji ∀i̸ = j,i = 1,n, j = 1,n nên kai j = −kaji ∀i̸ = j,i = 1,n, j = 1,n
⇒kAn là ma trận phản xứng cấp n (2)
Từ(1) và (2) suy ra tập các ma trận phản xứng của tập các ma trận vuông cấp n là không gian vector
con.
**Câu 3. Cho V1,V2 là hai không gian vector con của KGVT V. Chứng minh:**
a) V1 ∩V2 là KGVT con của V.
b) V1 +V2 := {u1 +u2|u1 ∈V1,u2 ∈V2} là KGVT con của V
Gợi ý :
Cần nắm vững các tiên đềđểmột tập thoảmãn một không gian vector con.
[Hướng dẫn giải]
a) GiảsửV là không gian vector trên trường R

<!-- PAGE 5 -->
### Trang 5

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Lấy bất kì u,v ∈V1 ∩V2 có u ∈V1,u ∈V2,v ∈V1,v ∈V2
Vì V1,V2 là các không gian con nên u+v ∈V1,u+v ∈V2. Từđó u+v ∈V1 ∩V2.
=⇒V1 ∩V2 đóng kín với phép cộng.
Với u ∈V1 ∩V2,k ∈R dễthấy u ∈V1,u ∈V2 và V1,V2 là các không gian con nên ku ∈V1 và ku ∈V2.
Suy ra ku ∈V1 ∩V2.
=⇒V1 ∩V2 đóng kín với phép nhân với phần tửcủa R.
Vậy V1 ∩V2 là không gian con của V.
b) Lấy u, v bất kì trong V1 +V2. Khi đó:
u = u1 +u2 với u1 ∈V1,u2 ∈V2
v = v1 +v2 với v1 ∈V1,v2 ∈V2
Từđó: u+v = (u1 +v1)+(u2 +v2)
Rõ ràng u1 +v1 ∈V1,u2 +v2 ∈V2 nên suy ra u+v ∈V1 +V2.
=⇒V1 +V2 đóng kín với phép cộng.
Lấy u bất kì trong V1 +V2, k bất kì trong R. Khi đó: u = u1 + u2 với u1 ∈V1,u2 ∈V2. Ta có ku =
k(u1 +u2) = ku1 +ku2
Dễthấy ku1 ∈V1,ku2 ∈V2 nên ku ∈V1 +V2
=⇒V1 +V2 đóng kín với phép nhân với một sốtrong R.
Vậy V1 +V2 là không gian con của V.
**Câu 4. Cho V1,V2 là hai không gian vector con của KGVT V. Ta nói V1,V2 là bù nhau nếu V1 +V2 =**
V,V1 ∩V2 = {θ}. Chứng minh rằng V1,V2 bù nhau khi và chỉkhi mọi vector u của V có biểu diễn duy
nhất dưới dạng u = u1 +u2, (u1 ∈V1,u2 ∈V2).
Gợi ý :
• Hiểu khái niệm hai không gian con bù nhau: tổng bằng V và giao chỉchứa θ.
• Với chiều thuận: dùng giảsửV1 ∩V2 = {θ} đểchứng minh tính duy nhất.
• Với chiều nghịch: dùng tính duy nhất đểsuy ra V1 +V2 = V và giao chỉcòn θ.
[Hướng dẫn giải]
- Chiều thuận:
Giảsửu có thểbiểu diễn dưới dạng u = u1 +u2 = u′
1 +u′
2 với u1,u′
1 ∈V1;u2,u′
2 ∈V2
Khi đó: u1 −u′
1 = u′
2 −u2
Mà: u1 −u′
1 ∈V1,u′
2 −u2 ∈V2
⇒u1 −u′
1,u′
2 −u2 ∈V1 ∩V2
⇒u1 −u′
1 = u′
2 −u2 = 0
⇒u1 = u′
1,u2 = u′
Vậy mọi vector u của V có biểu diễn duy nhất dưới dạng u = u1 +u2, (u1 ∈V1,u2 ∈V2).
- Chiều nghịch:
Mọi vector u thuộc V đều có thểbiểu diễn duy nhất dưới dạng u = u1 +u2, (u1 ∈V1,u2 ∈V2)
⇒V = V1 +V2

<!-- PAGE 6 -->
### Trang 6

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Ta cần chứng minh: V1 ∩V2 = {0}
Thật vậy, giảsửu ∈V1 ∩V2
Do V1 và V2 là hai không gian con của V nên 0 ∈V1 và 0 ∈V2
⇒0,u ∈V1 ∩V2
Mà: u = 0+u = u+0 và do tính duy nhất ⇒u = 0
Vậy V1 ∩V2 = {0}
**Câu 5. Trong KGVT V, cho hệvéc tơ {u1,u2,...,un,un+1} là phụthuộc tuyến tính và {u1,u2,...,un} là**
hệđộc lập tuyến tính. Chứng minh un+1 là tổhợp tuyến tính của các véc tơ u1,u2,...,un.
Gợi ý :
• Dùng định nghĩa phụthuộc tuyến tính đểlập ràng buộc không tầm thường giữa các véc tơ.
• Khai thác tính độc lập tuyến tính của {u1,...,un} đểsuy ra hệsốcủa un+1 không thểbằng 0.
• Từđó giải biểu thức đểviết un+1 thành tổhợp tuyến tính của u1,...,un.
[Hướng dẫn giải]
Vì hệ(u1,u2,...,un,un+1) phụthuộc tuyến tính nên tồn tại ràng buộc tuyến tính không tầm thường:
λ1u1 +λ2u2 +...+λn+1un+1 = 0
• Nếu λn+1 = 0 thì λ1u1 +λ2u2 +...+λnun = 0 vì {u1,u2,...,un} là hệđộc lập tuyến tính nên từràng
buộc tuyến tình trên ta suy ra λ1 = λ2 = ... = λn = 0. Điều này mâu thuẫn với λ1,λ2,...,λn+1 không
đồng thời bằng 0.
• Vậy λn+1̸ = 0. Khi đó:
un+1 = −1
λn+1
(λ1u1 +λ2u2 +...+λnun)
⇒un+1 là tổhợp tuyến tính của các vector u1,u2,...,un.
**Câu 6. Cho {v1,v2,...,vm} là hệsinh của W1, {u1,u2,...,un} là hệsinh của W2 với W1,W2 là các**
không gian con của V. Chứng minh {v1,...,vm,u1,...,un} là hệsinh của W1 +W2.
Gợi ý :
• Nhớrằng một hệsinh cho phép biểu diễn mọi phần tửtrong không gian bằng tổhợp tuyến tính
của các véc tơ trong hệ.
• Với chiều W1 +W2 ⊂span{vi,u j}: viết phần tửcủa W1 +W2 dưới dạng v + u rồi thay bằng tổ
hợp của các véc tơ sinh.
• Với chiều ngược lại: tách một tổhợp tuyến tính của {vi,u j} thành hai phần thuộc W1 và W2.
• Kết luận hai bao hàm đểsuy ra {v1,...,vm,u1,...,un} là hệsinh của W1 +W2.
[Hướng dẫn giải]
• Ta có {v1,v2,...,vm} là hệsinh của W1, {u1,u2,...,un} là hệsinh của W2

<!-- PAGE 7 -->
### Trang 7

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
W1 +W2 = {v+u|v ∈W1,u ∈W2}
Lấy v+u ∈W1 +W2 với v ∈W1,u ∈W2. Khi đó:
v = k1v1 +k2v2 +···+kmvm với k1,k2,...,km ∈R
u = l1u1 +l2u2 +···+lnun với l1,l2,...,ln ∈R
Do đó: u+v = k1v1 +k2v2 +···+kmvm +l1u1 +l2u2 +···+lnun,ki,l j ∈R
=⇒u + v ∈span{v1,v2,...,vm,u1,u2,...,un}
Vậy W1 +W2 ⊂span{v1,v2,...,vm,u1,u2,...,un}
• Lấy w ∈span{v1,v2,...,vm,u1,u2,...,un} có
w = t1v1 +t2v2 +···+tmvm +tm+1u1 +tm+2um+2 +···+tm+nun
Đặt w1 = t1v1 +t2v2 +···+tmv, w2 = tm+1u1 +tm+2um+2 +···+tm+nun
Ta có w1 ∈W1,w2 ∈W2.
=⇒w = w1 +w2 ∈W1 +W2.
Vậy span{v1,v2,...,vm,u1,u2,...,un} ⊂W1 +W2
• Ta nhận được W1 +W2 = span{v1,v2,...,vm,u1,u2,...,un} nghĩa là {v1,...,vm,u1,...,um} là hệsinh
của W1 +W2
**Câu 7.**
Viết v dưới dạng một tổhợp tuyến tính của u1, u2 và u3, trong đó:
v = (3;0;−6), u1 = (1;−1;2), u2 = (2;4;−2), u3 = (1;2;−4).
a)
Biểu diễn đa thức v = t2 +4t −3 trên R dưới dạng tổhợp tuyến tính của các đa thức:
p1 = t2 −2t +5, p2 = 2t2 −3t, p3 = t +3.
b)
Gợi ý :
- B1: Giảsửv = a1u1 +a2u2 +...+anun (ai là các hệsốcần tìm)
- B2: Đưa vềhệphương trình, ma trận rồi giải đểtìm ai
- B3: Kết luận.
[Hướng dẫn giải]
a) +) Đặt v = c1u1 +c2u2 +c3u3 (c1;c2;c3 ∈R)
⇒(3;0;−6) = c1(1;−1;2)+c2(2;4;−2)+c3(1;2;−4) ⇔









c1 +2c2 +c3 = 3
−c1 +4c2 +2c3 = 0
2c1 −2c2 −4c3 = −6
+) Xét A = [A|B] =


−1
−2
−4
−6


H2+H1→H2
−−−−−−−→
H3−2H1→H3


−6
−6
−12



<!-- PAGE 8 -->
### Trang 8

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
H3−H2→H3
−−−−−−−→


−3
−9


+) Khi đó:









c1 +2c2 +c3 = 3
6c2 +3c3 = 3
−3c3 = −9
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
c1 = 2
c2 = −1
c3 = 3
⇒v = 2u1 −u2 +3u3
+) Kết luận: v = 2u1 −u2 +3u3
b) +) Đặt v = c1p1 +c2p2 +c3p3 (c1;c2;c3 ∈R)
⇒t2 +4t −3 = c1(t2 −2t +5)+c2(2t2 −3t)+c3(t +3) ⇔









c1 +2c2 = 1
−2c1 −3c2 +c3 = 4
5c1 +3c3 = −3
+) Xét A = [A|B] =


−2
−3
−3


H2+2H1→H2
−−−−−−−−−−→
H3+2H2−H1→H3


−8


H3+8H1→H3
−−−−−−−→




+) Khi đó:









c1 +2c2 = 1
c2 +c3 = 6
13c3 = 52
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
c1 = −3
c2 = 2
c3 = 4
⇒v = −3p1 +2p2 +4c3
+) Kết luận: v = −3p1 +2p2 +4c3
**Câu 8. Trong R3 xét xem các hệvéctơ sau có độc lập tuyến tính hay phụthuộc tuyến tính:**
a) v1 = (4;−2;6),v2 = (−6;3;−9).
b) v1 = (2;3;−1),v2 = (3;−1;5),v3 = (−1;3;−4).
c) v1 = (1;2;3),v2 = (3;6;7),v3 = (−3;1;3),v4 = (0;4;2).
Gợi ý :
- Hệcác vectơ {u1,u2,...,un} gọi là:
+ Phụthuộc tuyến tính nếu tồn tại ít nhất một hệsốλi̸ = 0
+ Độc lập tuyến tính nếu và chỉnếu khi λ1u1+λ2u2+...+λnun = 0 sẽkéo theo λ1 = λ2 = ... = λn = 0

<!-- PAGE 9 -->
### Trang 9

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
hay hệphương trình vectơ λ1u1+λ2u2+...+λnun = 0 có nghiệm duy nhất tầm thường là (0,0,...,0).
- Các bước làm:
+ B1: Xét λ1u1 +λ2u2 +...+λnun = 0
+ B2: Lập hệphương trình theo từng tọa độ(hoặc theo từng hệsố) rồi giải hệ.
+ B3: Xét nghiệm:
• Nếu hệcó nghiệm duy nhất λ1 = λ2 = ... = λn = 0 ⇒Hệđộc lập tuyến tính.
• Nếu hệcó vô sốnghiệm hoặc có nghiệm khác 0 ⇒Hệphụthuộc tuyến tính.
[Hướng dẫn giải]
a) Xét:
λ1v1 +λ2v2 = θ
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
4λ1 −6λ2 = 0
−2λ1 +3λ2 = 0
6λ1 −9λ2 = 0
⇔



λ1 = 3
λ2 = 2
Vậy hệ{v1,v2} phụthuộc tuyến tính
b) Xét:
λ1v1 +λ2v2 +λ3v3 = θ
Ta có:

−1
−1
−1
−4

= −9̸ = 0
Vậy hệ{v1,v2,v3} độc lập tuyến tính
c) Vì sốvéctơ của hệlớn hơn dim R3 ⇒hệ{v1,v2,v3,v4} phụthuộc tuyến tính
**Câu 9. Trong không gian P2[x], xét xem hệvéc tơ B = {u1 = 1+2x,u2 = 3x−x2,u3 = 2−x+x2} độc**
lập tuyến tính hay phụthuộc tuyến tính.
Gợi ý :
- Các bước làm:
+ B1: Xét λ1u1 +λ2u2 +...+λnun = 0
+ B2: Lập hệphương trình theo từng tọa độ(hoặc theo từng hệsố) rồi giải hệ.
+ B3: Xét nghiệm:
• Nếu hệcó nghiệm duy nhất λ1 = λ2 = ... = λn = 0 ⇒Hệđộc lập tuyến tính.
• Nếu hệcó vô sốnghiệm hoặc có nghiệm khác 0 ⇒Hệphụthuộc tuyến tính.
[Hướng dẫn giải]
Xét ràng buộc tuyến tính:
λ1u1 +λ2u2 +λ3u3 = 0
⇔λ1(1+2x)+λ2(3x−x2)+λ3(2−x+x2) = 0
∀x
⇔(λ1 +2λ3)+(2λ1 +3λ2 −λ3)x+(λ3 −λ2)x2 = 0
∀x

<!-- PAGE 10 -->
### Trang 10

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
⇔













λ1 +2λ3
= 0
2λ1 +3λ2 −λ3
= 0
λ3 −λ2
= 0
⇔













λ1 = 0
λ2 = 0
λ3 = 0
Vậy hệvector B độc lập tuyến tính
**Câu 10. Cho v1, v2 và v3 là ba vector độc lập tuyến tính trong không gian vector V.**
Chứng minh rằng {v1 −v2,v2 −v3,v1 +v2 +v3} độc lập tuyến tính.
a)
Chứng minh rằng {v1 −v2,v2 −v3,v1 −2v2 +v3} phụthuộc tuyến tính.
b)
Với giá trịnào của a thì hệ{v1 −v2,v2 −v3,v1 +av2 +v3} độc lập tuyến tính?
c)
[Hướng dẫn giải]
Gợi ý :
Hệvector u1, u2,..,un của không gian vector V trên trường K được gọi là phụthuộc tuyến nếu tồn
tại các vô hướng x1, x2,...,xn của K thỏa mãn không phải tất cảđều bằng sao cho x1u1 +x2u2 +...+
xnun = θ.
a) +) Xét phương trình:
c1(v1 −v2)+c2(v2 −v3)+c3(v1 +v2 +v3) = θ (c1;c2;c3 ∈R)
⇔(c1 +c3)v1 +(−c1 +c2 +c3)v2 +(−c2 +c3)v3 = θ ⇒









c1 +c3 = 0
−c1 +c2 +c3 = 0
−c2 +c3 = 0
+) Xét A =







−1
−1







⇒detA = 3̸ = 0 ⇒r(A) = 3 = Sốẩn
⇒Hệphương trình chỉcó nghiệm tầm thường
⇒Hệ{v1 −v2,v2 −v3,v1 +v2 +v3} độc lập tuyến tính
b) +) Xét phương trình:
c1(v1 −v2)+c2(v2 −v3)+c3(v1 −2v2 +v3) = θ (c1;c2;c3 ∈R)
⇔(c1 +c3)v1 +(−c1 +c2 −2c3)v2 +(−c2 +c3)v3 = θ ⇒









c1 +c3 = 0
−c1 +c2 −2c3 = 0
−c2 +c3 = 0

<!-- PAGE 11 -->
### Trang 11

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
+) Xét A =







−1
−2
−1







H2+H1→H2
−−−−−−−→







−1
−1







H3+H2→H3
−−−−−−−→







−1







⇒r(A) = 2 < 3(Sốẩn) nên hệphương trình có nghiệm không tầm thường
⇒Hệ{v1 −v2,v2 −v3,v1 −2v2 +v3} phụthuộc tuyến tính
c) +) Xét phương trình:
c1(v1 −v2)+c2(v2 −v3)+c3(v1 +av2 +v3) = θ (c1;c2;c3 ∈R)
⇔(c1 +c3)v1 +(−c1 +c2 +ac3)v2 +(−c2 +c3)v3 = θ ⇒









c1 +c3 = 0
−c1 +c2 +ac3 = 0
−c2 +c3 = 0
(∗)
+) Xét A =







−1
a
−1







H2+H1→H1
−−−−−−−→







a+1
−1







H3+H2→H3
−−−−−−−→







a+1
a+2







Hệ{v1 −v2,v2 −v3,v1 +av2 +v3} độc lập tuyến tính
⇔Hệ(∗) chỉcó nghiệm tầm thường ⇔r(A) = 3 = Sốẩn ⇔a+2̸ = 0 ⇔a̸ = −2
+) Kết luận: Với a̸ = −2 thì hệđã cho độc lập tuyến tính
**Câu 11. Trong R3, chứng minh v1 = (1;1;1),v2 = (1;1;2),v3 = (1;2;3) lập thành một cơ sở. Xác**
định chuyển từcơ sởchính tắc sang cơ sởtrên và tìm tọa độcủa x = (6,9,14) theo cách trực tiếp và
dùng công thức đổi tọa độ.
[Hướng dẫn giải]
+) Xét ràng buộc tuyến tính:
λ1v1 +λ2v2 +λ3v3 = 0
⇔λ1(1;1;1)+λ2(1;1;2)+λ3(1;2;3) = (0;0;0)
⇔













λ1 +λ2 +λ3
= 0
λ1 +λ2 +2λ3
= 0
λ1 +2λ2 +3λ3
= 0
⇔













λ1 = 0
λ2 = 0
λ3 = 0
⇒Hệvector {v1;v2;v3} độc lập tuyến tính
⇒dimR3 = dim(span{v1;v2;v3}) = 3

<!-- PAGE 12 -->
### Trang 12

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
⇒Hệvector {v1;v2;v3} là một cởsởcủa R3
* Tìm tọa độcủa x = (6;9;14)
- Cách 1:
+) Giảsửtọa độcủa x = (6;9;14) là (a,b,c)
⇔













a+b+c
= 6
a+b+2c
= 9
a+2b+3c
= 14
⇔













a = 1
b = 2
c = 3
+) Vậy tọa độcủa x = (6;9;14) theo cơ sở{v1;v2;v3} là (1;2;3)
- Cách 2:
+) Ma trận chuyển từcơ sởchính tắc E sang cơ sởV = {v1;v2;v3} là C =














[x]V = C−1.[x]E =














−1
.














=







−1
−2
−1







.














=














+) Vậy tọa độcủa x = (6;9;14) theo cơ sở{v1;v2;v3} là (1;2;3)
**Câu 12. Trong các trường hợp sau, chứng minh B = {v1,v2,v3} là một cơ sởcủa R3 và tìm [v]B biết**
rằng:
a) v1 = (2;1;1),v2 = (6;2;0),v3 = (7;0;7),v = (15;3;1).
b) v1 = (0;1;1),v2 = (2;3;0),v3 = (1;0;1),v = (2;3;0).
[Hướng dẫn giải]
Gợi ý :
Cần nhớcác tính chất sau:
+ HệB là một cơ sởcủa R3 ⇔HệB là hệsinh độc lập tuyến tính.
+ Công thức đổi tọa : Cho không gian V với hai cơ sởB1 = {u1,u2,...,un}; B2 = {v1,v2,...,vn}. Khi
đó vector v bất kì của V có công thức sau: [v]B2 = CB2→B1.[v]B1
a) Ma trận tọa độcủa hệvector B theo cơ sởchính tắc E của R3 là:

<!-- PAGE 13 -->
### Trang 13

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
A =














H1↔H3
−−−−→














H3−2H2→H3
−−−−−−−→
H2−H1→H2







−7







H3−H2→H3
−−−−−−−→







−7







⇒sốvector của B = r(A) = dim(R3) = 3 ⇒hệđộc lập tuyến tính. Vậy B là một cơ sởcủa R3.
Khi đó, ma trận A là ma trận chuyển cơ sởtừcơ sởE sang cơ sởB. Ta có:
[v]E = A.[v]B ⇔[v]B = A−1.[v]E ⇔v[B] =














−1
.














=







−2.5
2.75
0.5







b) Ma trận tọa độcủa hệvector B theo cơ sởchính tắc E của R3 là:
A =














H1↔H3
−−−−→














H2−H1→H2
−−−−−−−→







−1







3H3−2H2→H3
−−−−−−−−→







−1







⇒sốvector của B = r(A) = dim(R3) = 3 ⇒hệđộc lập tuyến tính. Vậy B là một cơ sởcủa R3.
Ta thấy ngay: v = 0.v1 +v2 +0.v3 nên [v]B = (0;1;0)T
**Câu 13. Tìm cơ sởvà sốchiều của không gian con sinh bởi hệvéctơ sau:**
a) v1 = (2;1;3;4),v2 = (1;2;0;1),v3 = (−1;1;−3;0) trong R4
b) v1 = (2;0;1;3;−1),v2 = (1;1;0;−1;1),v3 = (0;−2;1;5;−3),v4 = (1;−3;2;9;−5) trong R5
[Hướng dẫn giải]
Gợi ý :
Bước 1: Lập ma trận theo hàng các vector
Bước 2: Đưa ma trận vềdạng bậc thang
Bước 3: Chọn các hàng khác 0 trong ma trận sau khi rút gọn. Khi đó, chúng tạo thành cơ sởcủa
không gian con sinh bởi hệvector ban đầu và sốchiều của không gian đó bằng sốhàng khác 0 của
ma trận rút gọn thu được.
a) Ta có: AT =







−1
−3







2H2−H1→H2
−−−−−−−→
2H3+H1→H3







−3
−2
−3







H3−H2→H3
−−−−−−−→







−3
−2








<!-- PAGE 14 -->
### Trang 14

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Vậy dim span{v1,v2,v3} = r(AT) = 3,với {(2;1;3;4),(0;3;−3;−2),(0;0;0;6)}là một cơ sở.
b) Ta có: AT =











−1
−1
−2
−3
−3
−5











2H2−H1→H2
−−−−−−−→
2H4−H1→H4











−1
−1
−5
−2
−3
−6
−9











H3+H2→H3
−−−−−−−→
H4+3H2→H4











−1
−1
−5











Vậy dim span{v1,v2,v3,v4} = r(AT) = 2,với {(2;0;1;3;−1),(0;2;−1;−5;3)}là một cơ sở.
**Câu 14. Trong R4 cho các véc tơ: u1 = (1;0;1;0),u2 = (0;1;−1;1),u3 = (1;1;1;2),u4 = (0;0;1;1).**
Đặt V1 = span{u1,u2},V2 = span{u3,u4}. Tìm cơ sởvà sốchiều của các KGVT V1 +V2, V1 ∩V2.
Gợi ý :
• Viết ma trận A là ma trận toa độtheo cơ sởchính tắc của hệsinh.
• Kiểm tra hạng của A đểtìm sốvector độc lập tuyến tính đểtìm cơ sởcủa các không gian vector.
[Hướng dẫn giải]
* V1 +V2 = span{u1,u2,u3,u4}, xét ma trận tọa độcủa hệ{u1,u2,u3,u4} theo cơ sởchính tắc ta có:
A =











−1











H3−H1→H3
−−−−−−−→











−1











H3+H2→H3
−−−−−−−→
H4−H2→H4






















H4−H3→H4
−−−−−−−→






















Do đó: r(A) = 3 ⇒dim(V1 +V2) = 3 và có hệ{u1,u2,u4} là một cơ sở. (vì 3 vector này độc lập
tuyến tính)

<!-- PAGE 15 -->
### Trang 15

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
* Ta có:
V1 = span{u1,u2} = span{(1,0,1,0),(0,1,−1,1)} = span{(1,1,0,1),(0,1,−1,1)}
V2 = span{u3,u4} = span{(1,1,1,2),(0,0,1,1)} = span{(1,1,0,1),(0,0,1,1)}
Do: u ∈V1 ∩V2 ⇔



u ∈V1 ⇔u = k1(1,1,0,1)+k2(0,1,−1,1)
u ∈V2 ⇔u = k3(1,1,0,1)+k4(0,0,1,1)
⇔u = k(1,1,0,1)
Vậy dim(V1 ∩V2) = 1 và hệ{(1,1,0,1)} là một cơ sởcủa V1 ∩V2
**Câu 15. Trong P3[x] cho các véc tơ v1 = 1,v2 = 1+x,v3 = x+x2,v4 = x2 +x3.**
a) Chứng minh rằng B = {v1,v2,v3,v4} là một cơ sởcủa P3[x].
b) Tìm tọa độcủa véc tơ v = 2+3x−x2 +2x3 đối với cơ sởtrên.
c) Tìm tọa độcủa véc tơ v = a0 +a1x+a2x2 +a3x3 đối với cơ sởtrên.
Gợi ý :
• Viết các vector v1,v2,v3,v4 theo cơ sởchuẩn E đểlập ma trận chuyển A.
• Kiểm tra hạng của A đểkết luận B là cơ sở.
• Dùng công thức chuyển tọa độ: [v]B = A−1[v]E.
• Khi tìm tọa độcủa đa thức, chỉcần viết [v]E rồi nhân với A−1.
[Hướng dẫn giải]
a) Ma trận tọa độcủa hệvector B theo cơ sởchính tắc E của P3[x] là:
A =






















⇒r(A) = 4 = dimP3[x] = sốvector của B. Vậy B là một cơ sởcủa P3[x].
b) A là ma trận chuyển cơ sởtừcơ sởB sang cơ sởchính tắc E của P3[x] nên ta có:
[v]E = A.[v]B ⇔[v]B = A−1.[v]E ⇔v[B] =






















−1
.











−1











=











−4
−3











c) Tương tự, ta có:

<!-- PAGE 16 -->
### Trang 16

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
[v]E = A.[v]B ⇔[v]B = A−1.[v]E ⇔v[B] =






















−1
.











a0
a1
a2
a3











⇒[v]B =











−1
−1
−1
−1











.











a0
a1
a2
a3











=











a0 −a1 +a2 −a3
a1 −a2 +a3
a2 −a3
a3











**Câu 16. Xét E = {1,x,x2,x3} là cơ sởchính tắc của P3[x] và B = {1,1+x,(1+x)2,(1+x)3}.**
(a) Chứng minh rằng B là cơ sởcủa P3[x].
(b) Tìm các ma trận chuyển từE sang B và từB sang E.
(c) Tìm tọa độcủa v = 2+2x−x2 +3x3 đối với cơ sởB.
Gợi ý :
• Cần nắm vững kiến thức vềcơ sởtrong không gian vector.
• Cần ghi nhớcông thức quan trọng: [v]B2 = CB2→B1.[v]B1
[Hướng dẫn giải]
a) Chứng minh B là cơ sởcủa P3[x]
+) Không gian P3[x] có sốchiều là 4, B có 4 vector. Vì vậy, đểchứng minh B là cơ sở, ta chỉcần chứng
minh B là một hệđộc lập tuyến tính.
+) Ta xét ma trận P có các cột là tọa độcủa các vector trong B viết theo cơ sởchính tắc E = {1,x,x2,x3}:
P =























<!-- PAGE 17 -->
### Trang 17

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
+) Ma trận CB→E (ma trận chuyển cơ sởtừB sang E) là:
PB→E = P.E−1 =






















+) Ta tính định thức của P. Vì P là ma trận tam giác trên, định thức của nó bằng tích các phần tửtrên
đường chéo chính:
det(P) = 1·1·1·1 = 1
+) Vì det(P) = 1̸ = 0, nên các vector của B độc lập tuyến tính. Do đó B là 1 cơ sởcủa P3[x]
—
+) b) Tìm ma trận chuyển cơ sở
+) Ma trận chuyển từB sang E: Như đã tính ởtrên:
PB→E =






















+) Ma trận chuyển từE sang B:
PE→B = (PB→E)−1 =











−1
−1
−2
−3











—
+) c) Tìm tọa độcủa v đối với cơ sởB

<!-- PAGE 18 -->
### Trang 18

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
+) Ta có công thức: [v]B = PE→B ·[v]E. +) Tọa độcủa v = 2+2x−x2 +3x3 trong cơ sởchính tắc E là:
[v]E =











−1











+) Áp dụng công thức đổi toạđộ:
[v]B = PB→E.[v]E =











−1
−1
−2
−3






















−1











=











−4
−10











+) Vậy, tọa độcủa v đối với cơ sởB là (−4,13,−10,3).
**Câu 17. Trong R4, cho các vector sau: u1 = (1;3;−2;1),u2 = (−2;3;1;1),u3 = (2;1;0;1),u =**
(1;−1;−3;m). Tìm m đểu ∈span{u1,u2,u3}
Gợi ý :
• Cần nắm vững kiến thức vềđiều kiện có nghiệm của hệphương trình tuyến tính.
• Cần ghi nhớđịnh lý quan trọng (Kronecker-Capelli):
u ∈span{u1,u2,u3} ⇐⇒Hệcó nghiệm ⇐⇒r(A) = r(A)
[Hướng dẫn giải]
• u ∈span{u1,u2,u3} ⇐⇒∃(x1,x2,x3) với xi ∈R,i = 1,3 thoảmãn u = x1u1 +x2u2 +x3u3
⇐⇒Hệ















x1 −2x2 +2x3 = 1
3x1 +3x2 +1x3 = −1
−2x1 +x2 +0x3 = −3
x1 +x2 +x3 = m
có nghiệm
Ta có A =


−2
−1
−2
−3
m


H2−3H1→H2
H3+2H1→H3
−−−−−−−→
H4−H1→H4


−2
−5
−4
−3
−1
−1
m−1



<!-- PAGE 19 -->
### Trang 19

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
H3+ 1
3H2→H3
−−−−−−−−→
H4−1
3H2→H4


−2
−5
−4
−7
3m+1


H4−2
7H3→H4
−−−−−−−−→


−2
−2
−4
−7
m+1


Hệcó nghiệm ⇐⇒m+1 = 0 ⇐⇒m = −1.
**Câu 18. Cho KGVT P3[x] và hệvéctơ sau:**
v1 = 1+x2 +x3,
v2 = x−x2 +2x3,
v3 = 2+x+3x3,
v4 = −1+x−x2 +2x3
a) Tìm hạng của hệVéctơ.
b) Tìm một hệcơ sởcủa không gian span{v1,v2,v3,v4}
Gợi ý :
Bước 1: Lập ma trận toạđộtheo cơ sởchính tắc theo hàng của hệvector
Bước 2: Đưa ma trận vềdạng bậc thang. Rồi đưa ra kết luận vềhạng của hệvector.
Bước 3: Chọn các hàng khác 0 trong ma trận sau khi rút gọn. Khi đó, chúng tạo thành cơ sởcủa
không gian con sinh bởi hệvector ban đầu và sốchiều của không gian đó bằng sốhàng khác 0 của
ma trận rút gọn thu được.
[Hướng dẫn giải]
a) Ta có: AT =











−1
−1
−1











H3−2H1→H3
−−−−−−−→
H4+H1→H4











−1
−2











H3−H2→H3
−−−−−−−→
H4−H2→H4











−1
−1
−1











H4+H3→H4
−−−−−−−→











−1
−1
−1











Vậy r(AT) = 3 ⇒hạng của hệ{v1,v2,v3,v4} là 3
b) Một cơ sởcủa không gian span{v1,v2,v3,v4} là {(1+x2 +x3),(x−x2 +2x3),(−x2 −x3)}
**Câu 19. Cho không gian P2015[x]−các đa thức bậc không quá 2015 và tập W1 = {p ∈**
P2015[x]|p(−x) = p(x),∀x ∈R}. Chứng minh rằng W1 là không gian con của P2015[x]. Chỉra sốchiều
và một cơ sởcủa W1 (không cần chứng minh).

<!-- PAGE 20 -->
### Trang 20

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
Gợi ý :
• Cần nắm vững các tiên đềđểmột tập thoảmãn một không gian vector con.
• Cần chứng minh W1 đóng kín với phép cộng vector và phép nhân vector với một sốthực.
[Hướng dẫn giải]
+) Giảsử: p1, p2 ∈W1 theo bài ra ta có:



p1(−x) = p1(x)
p2(−x) = p2(x)
(1)
+) Từ(1) ta suy ra được :



(p1 + p2)(−x) = (p1 + p2)(x)
(kp1)(−x) = (kp1)(x),k ∈R
(2)
+) Từ(2) ta suy ra được: W1 là không gian con của P2015[x]
+) Một cơ sởcủa W1 là: {1,x2,x4,...,x2014} và sốchiều của không gian con W1 là 1008.
**Câu 20. Tìm cơ sởvà sốchiều của không gian nghiệm của hệphương trình thuần nhất sau:**
a)















x1 −x2 +2x3 +2x4 −x5 = 0
x1 −2x2 +3x3 −x4 +5x5 = 0
2x1 +x2 +x3 +x4 +3x5 = 0
3x1 −x2 −2x3 −x4 +x5 = 0
b)









2x1 −x2 +3x3 −2x4 +4x5 = 0
4x1 −2x2 +5x3 +x4 +7x5 = 0
2x1 −x2 +x3 +8x4 +2x5 = 0
Gợi ý :
• Dùng khửGauss tìm hạng r(A).
• Sốchiều: dim = 5−r(A).
• Cơ sởchính là các vector của hệnghiệm cơ bản.
[Hướng dẫn giải]
a) Ta có:
¯A =


−1
−1
−2
−1
−1
−2
−1


H2=H2−H1,H3=H3−2H1
−−−−−−−−−−−−−−→
H4=H4−3H1


−1
−1
−1
−3
−3
−3
−8
−7



<!-- PAGE 21 -->
### Trang 21

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
H3=H3+3H2
−−−−−−−→
H4=H4+2H2


−1
−1
−1
−3
−12
−6
−13


H3↔H4
−−−−→


−1
−1
−1
−3
−6
−13
−12


Phương trình đã cho trởthành:















x1 −x2 +2x3 +2x4 −x5
= 0
−x2 +x3 −3x4 +6x5
= 0
−6x3 −13x4 +16x5
= 0
−12x4 +23x5
= 0
⇔



























x1
= −79t
x2
= −89t
x3
= −107t
x4
= 23t
x5
= t
Nghiệm của phương trình đã cho là:
(x1,x2,x3,x4,x5) = (−79t
72 ,−89t
72 ,−107t
72 , 23t
12 ,t) = t(−79
72,−89
72,−107
72 , 23
12,1)
Cơ sởcủa không gian nghiệm đã cho là: {(−79
72,−89
72,−107
72 , 23
12,1)}, có sốchiều là 1
b) Ta có:
¯A =


−1
−2
−2
−1


H2=H2−2H1
−−−−−−−→
H3=H3−H1


−1
−2
−1
−1
−2
−2


H3=H3−2H2
−−−−−−−→


−1
−2
−1
−1


Phương trình đã cho trởthành:



2x1 −x2 +3x3 −2x4 +4x5
= 0
−x3 +5x4 −x5
= 0
⇔





















x1
= a
x2
= 2a+13b+c
x3
= 5b−c
x4
= b
x5
= c
Nghiệm của phương trình đã cho là: (x1,x2,x3,x4,x5) = (a,2a+13b+c,5b−c,b,c)
= a(1,2,0,0,0)+b(0,13,5,1,0)+c(0,1,−1,0,1)
Cơ sởcủa không gian nghiệm đã cho là: {(1,2,0,0,0),(0,13,5,1,0),(0,1,−1,0,1)}, có sốchiều là

<!-- PAGE 22 -->
### Trang 22

Hỗtrợsinh viên Bách Khoa
CLB HỗTrợHọc Tập
**Câu 21. ChoU,V là các không gian con hữu hạn chiều của không gian vectoW. Chứng minh dim(U +**
V) = dim(U)+dim(V)−dim(U ∩V).
Gợi ý :
• Dùng phương pháp mởrộng cơ sởtừgiao U ∩V ra U và V.
• Chứng minh hợp của các vector đó là cơ sởcủa tổng U +V.
• Đếm sốlượng vector đểsuy ra công thức.
[Hướng dẫn giải]
+) Giảsử{w1,w2,...,wm} là một cơ sởcủa không gian con U ∩V, cơ sởnày độc lập tuyến tính trong không
gian conU vàV. Do đó lấy {w1,w2,...,wm,u1,...,ui} là cơ sởcủa không gian vectoU và {w1,w2,...,wm,v1,...,vj}
là cơ sởcủa không gian vecto V
+) Khi đó dim(U ∩V) = m,dim(U) = m+i và dim(V) = m+ j
+) Mà (U +V) = {u+v,u ∈U,v ∈V} nên {w1,w2,...,wm,u1,...,ui,v1,...,vj} là một hệsinh của không
gian vecto (U +V) do đó dim(U +V) ≤m+i+ j.
Bây giờta chứng minh {w1,w2,...,wm,u1,...,ui,v1,...,vj} là một cơ sởcủa không gian vecto (U +V)
+) Xét: a1w1 +a2w2 +...+amwm +b1u1 +...+biui +c1v1 +...+cjvj = 0 (1) với ak,bk,ck ∈R
(1) ta có: c1v1 +...+cjvj = −a1w1 −a2w2 −...−amwm −b1u1 −...−biui (2)
+) Ta có VP (2) là một vecto thuộc không gian vecto U
Do đó c1v1 +...+cjvj ∈U mà c1v1 +...+cjvj ∈V nên c1v1 +...+cjvj ∈U ∩V (3)
Từ(3) suy ra: c1v1 +...+cjvj = d1w1 +...+dmwm hay c1v1 +...+cjvj −d1w1 +...−dmwm = 0
Mà {w1,w2,...,wm,v1,...,vj} là cơ sởV nên c1 = c2 = ... = cj = d1 = ... = dm = 0 (4)
Do đó (2) trởthành: a1w1 +a2w2 +...+amwm +b1u1 +...+biui = 0
Mà {w1,w2,...,wm,u1,...,ui} là cơ sởU nên a1 = ...am = b1 = ... = bi = 0 (5)
+) Từ(1), (4), (5) ta suy ra được: {w1,w2,...,wm,u1,...,ui,v1,...,vj} là một cơ sởcủa không gian vecto
(U +V)
Nên: dim(U +V) = m+i+ j từđó ta có: dim(U +V) = dim(U)+dim(V)−dim(U ∩V) (đpcm)
