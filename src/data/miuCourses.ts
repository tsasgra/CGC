import type { CourseData, QuizItem } from '../types/study';

export type MiuSubjectId = 'calculus-1' | 'linear-algebra';

export interface WorkedExample {
  problem: string;
  steps: string[];
  answer: string;
}

export interface EssayQuestion {
  id: string;
  chapterId: string;
  chapterTitle: string;
  title: string;
  points: number;
  prompt: string;
  solutionSteps: string[];
  rubric: string[];
}

export interface RichTopic {
  id: string;
  courseId: MiuSubjectId;
  chapterId: string;
  chapterTitle: string;
  title: string;
  estimatedMinutes: number;
  prerequisites: string[];
  summary: string;
  keyPoints: string[];
  formulas: string[];
  example: WorkedExample;
  sourceCitation: string;
  quickChecks: QuizItem[];
  quizzes: QuizItem[];
}

export interface RichChapter {
  id: string;
  title: string;
  topics: RichTopic[];
}

export interface RichCourse {
  id: MiuSubjectId;
  title: string;
  shortTitle: string;
  code: string;
  symbol: string;
  theme: 'mint' | 'purple';
  accentColor: string;
  examDaysFromNow: number;
  description: string;
  chapters: RichChapter[];
  essays: EssayQuestion[];
}

export const MIU_COURSES: RichCourse[] = [
  {
    id: 'calculus-1',
    title: 'Giải tích I',
    shortTitle: 'Giải tích I',
    code: 'MI1111 · HUST',
    symbol: '∫',
    theme: 'mint',
    accentColor: '#2EC492',
    examDaysFromNow: 14,
    description:
      'Đề cương ôn thi Giải tích I đại cương: Giới hạn & Liên tục, Đạo hàm & Vi phân, Tích phân hàm một biến, và Hàm nhiều biến cơ bản.',
    chapters: [
      {
        id: 'gt1-ch1',
        title: 'Chương 1: Hàm số & Giới hạn',
        topics: [
          {
            id: 'gt1-ch1-t1',
            courseId: 'calculus-1',
            chapterId: 'gt1-ch1',
            chapterTitle: 'Chương 1: Hàm số & Giới hạn',
            title: 'Giới hạn hàm số & Vô cùng bé tương đương',
            estimatedMinutes: 35,
            prerequisites: ['Hàm số sơ cấp cơ bản', 'Đại số lượng giác & logarit'],
            summary:
              'Vô cùng bé tương đương giúp rút gọn nhanh các giới hạn dạng vô định 0/0 khi x → 0 bằng cách thay thế các hàm phức tạp bằng đa thức bậc thấp tương đương.',
            keyPoints: [
              'Chỉ được thay thế vô cùng bé tương đương trong phép nhân hoặc chia; tuyệt đối thận trọng trong tổng/hiệu nếu triệt tiêu bậc thấp nhất.',
              'Luôn kiểm tra điều kiện u(x) → 0 trước khi áp dụng bảng vô cùng bé tương đương.',
              'Khi tổng/hiệu bị triệt tiêu bậc 1, chuyển sang khai triển Taylor - Maclaurin bậc cao hơn.',
            ],
            formulas: [
              '\\sin u \\sim u \\quad | \\quad \\tan u \\sim u \\quad | \\quad \\ln(1+u) \\sim u',
              'e^u - 1 \\sim u \\quad | \\quad 1 - \\cos u \\sim \\frac{u^2}{2} \\quad | \\quad (1+u)^\\alpha - 1 \\sim \\alpha u',
            ],
            example: {
              problem: 'Tính giới hạn $L = \\lim_{x \\to 0} \\frac{1 - \\cos 2x}{x \\cdot \\sin 3x}$.',
              steps: [
                'Khi $x \\to 0$, tử số có $1 - \\cos(2x) \\sim \\frac{(2x)^2}{2} = 2x^2$.',
                'Mẫu số có $\\sin(3x) \\sim 3x$ nên $x \\cdot \\sin(3x) \\sim 3x^2$.',
                'Thay vô cùng bé tương đương vào phép chia: $L = \\lim_{x \\to 0} \\frac{2x^2}{3x^2} = \\frac{2}{3}$.',
              ],
              answer: '$L = \\frac{2}{3}$',
            },
            sourceCitation: 'Giải tích I — Tài liệu mẫu chuẩn, trang 4 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-gt1-1a',
                question: 'Khi x → 0, biểu thức 1 − cos(x) tương đương với vô cùng bé nào?',
                options: ['x', 'x²', 'x² / 2', '2x²'],
                correctIndex: 2,
                explanation: 'Công thức chuẩn: 1 − cos u ~ u² / 2 khi u → 0.',
              },
              {
                id: 'qc-gt1-1b',
                question: 'Giá trị của lim (x → 0) [ ln(1 + 4x) / (2x) ] là bao nhiêu?',
                options: ['1/2', '2', '4', '0'],
                correctIndex: 1,
                explanation: 'Khi x → 0, ln(1 + 4x) ~ 4x nên 4x / (2x) = 2.',
              },
            ],
            quizzes: [
              {
                id: 'q-gt1-1',
                question: 'Giới hạn lim (x → 0) [ (e³ˣ − 1) / sin(6x) ] bằng bao nhiêu?',
                options: ['1/2', '2', '3', '1/3'],
                correctIndex: 0,
                explanation: 'e³ˣ − 1 ~ 3x và sin(6x) ~ 6x nên giới hạn bằng 3/6 = 1/2.',
              },
              {
                id: 'q-gt1-2',
                question: 'Trường hợp nào KHÔNG được phép thay thế trực tiếp vô cùng bé tương đương một cách tùy tiện?',
                options: [
                  'Tích của hai vô cùng bé',
                  'Thương của hai vô cùng bé',
                  'Hiệu hai vô cùng bé cùng bậc có hệ số bằng nhau',
                  'Lũy thừa bậc dương của một vô cùng bé',
                ],
                correctIndex: 2,
                explanation: 'Trong hiệu hai vô cùng bé triệt tiêu bậc thấp nhất, thay thế bậc 1 sẽ gây sai kết quả.',
              },
            ],
          },
          {
            id: 'gt1-ch1-t2',
            courseId: 'calculus-1',
            chapterId: 'gt1-ch1',
            chapterTitle: 'Chương 1: Hàm số & Giới hạn',
            title: 'Tính liên tục & Phân loại điểm gián đoạn',
            estimatedMinutes: 30,
            prerequisites: ['Giới hạn trái và giới hạn phải'],
            summary:
              'Hàm số f(x) liên tục tại x₀ khi giới hạn trái, giới hạn phải cùng tồn tại hữu hạn và bằng đúng giá trị f(x₀).',
            keyPoints: [
              'Điểm gián đoạn khử được: giới hạn trái = giới hạn phải hữu hạn nhưng khác f(x₀) (hoặc không xác định tại x₀).',
              'Điểm gián đoạn loại 1 (bước nhảy): hai giới hạn một phía hữu hạn nhưng khác nhau.',
              'Điểm gián đoạn loại 2: ít nhất một giới hạn một phía bằng ±∞ hoặc không tồn tại.',
            ],
            formulas: [
              '\\lim_{x \\to x_0^-} f(x) = \\lim_{x \\to x_0^+} f(x) = f(x_0)',
            ],
            example: {
              problem: 'Phân loại điểm gián đoạn $x = 0$ của hàm số $f(x) = \\frac{\\sin x}{x}$.',
              steps: [
                'Hàm số không xác định tại $x = 0$.',
                'Tính $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$ (hữu hạn).',
                'Vì giới hạn tồn tại hữu hạn nên $x = 0$ là điểm gián đoạn khử được (chỉ cần bổ sung $f(0) = 1$).',
              ],
              answer: '$x = 0$ là điểm gián đoạn khử được',
            },
            sourceCitation: 'Giải tích I — Tài liệu mẫu chuẩn, trang 8 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-gt1-2a',
                question: 'Nếu lim (x → 1⁻) f(x) = 2 và lim (x → 1⁺) f(x) = 5 thì x = 1 là điểm gián đoạn gì?',
                options: [
                  'Khử được',
                  'Loại 1 (bước nhảy)',
                  'Loại 2',
                  'Hàm liên tục tại x = 1',
                ],
                correctIndex: 1,
                explanation: 'Hai giới hạn một phía đều hữu hạn nhưng khác nhau nên là điểm gián đoạn loại 1.',
              },
            ],
            quizzes: [
              {
                id: 'q-gt1-3',
                question: 'Điểm x = 0 của hàm f(x) = 1/x thuộc loại điểm gián đoạn nào?',
                options: ['Khử được', 'Loại 1', 'Loại 2', 'Không gián đoạn'],
                correctIndex: 2,
                explanation: 'Giới hạn trái là -∞ và giới hạn phải là +∞ nên là gián đoạn loại 2.',
              },
            ],
          },
        ],
      },
      {
        id: 'gt1-ch2',
        title: 'Chương 2: Đạo hàm và Vi phân',
        topics: [
          {
            id: 'gt1-ch2-t1',
            courseId: 'calculus-1',
            chapterId: 'gt1-ch2',
            chapterTitle: 'Chương 2: Đạo hàm và Vi phân',
            title: 'Các quy tắc tính đạo hàm',
            estimatedMinutes: 45,
            prerequisites: ['Tính liên tục của hàm số', 'Định nghĩa & ý nghĩa đạo hàm'],
            summary:
              'Nhận diện phép toán ngoài cùng trước khi lấy đạo hàm. Với một tổng, lấy đạo hàm từng số hạng. Với một tích, lần lượt lấy đạo hàm một thừa số và giữ nguyên thừa số còn lại rồi cộng kết quả.',
            keyPoints: [
              'Xác định đúng cấu trúc hàm (tổng, tích, thương, hàm hợp) từ ngoài vào trong.',
              'Với hàm dạng u(x)^v(x), lấy logarit tự nhiên hai vế trước khi đạo hàm để tránh nhầm công thức.',
              'Áp dụng công thức Leibniz cho đạo hàm cấp cao của tích hai hàm số.',
            ],
            formulas: [
              "(x^n)' = n \\cdot x^{n-1} \\quad | \\quad (u \\cdot v)' = u'v + uv' \\quad | \\quad \\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}",
              "(f(g(x)))' = f'(g(x)) \\cdot g'(x)",
            ],
            example: {
              problem: 'Tính đạo hàm của hàm số $y = x^2 \\cdot \\sin(x)$.',
              steps: [
                'Đặt $u = x^2$ và $v = \\sin(x)$.',
                "Tính từng thành phần: $u' = 2x$ và $v' = \\cos(x)$.",
                "Áp dụng quy tắc tích $(u \\cdot v)' = u'v + uv'$: $y' = 2x \\cdot \\sin(x) + x^2 \\cdot \\cos(x)$.",
              ],
              answer: "$y' = 2x \\cdot \\sin(x) + x^2 \\cdot \\cos(x)$",
            },
            sourceCitation: 'Giải tích I — Tài liệu mẫu chuẩn, trang 6 · De_cuong_HUST.pdf, tr. 14',
            quickChecks: [
              {
                id: 'qc-gt1-3a',
                question: "Với hàm số y = x · cos(x), biểu thức nào sau đây là đạo hàm y'?",
                options: [
                  '−sin(x)',
                  'x · sin(x)',
                  'cos(x) − x · sin(x)',
                  'cos(x) + x · sin(x)',
                ],
                correctIndex: 2,
                explanation: "Áp dụng quy tắc tích: y' = (x)'·cos(x) + x·(cos x)' = cos(x) − x·sin(x).",
              },
              {
                id: 'qc-gt1-3b',
                question: 'Đạo hàm của y = e^(2x) là gì?',
                options: ['e^(2x)', '2e^(2x)', '2x·e^(2x−1)', 'e^x'],
                correctIndex: 1,
                explanation: "Theo quy tắc hàm hợp: (e^(2x))' = e^(2x) · (2x)' = 2e^(2x).",
              },
            ],
            quizzes: [
              {
                id: 'q-gt1-4',
                question: 'Đạo hàm của hàm số y = x · eˣ là gì?',
                options: ['eˣ', '(x + 1)eˣ', 'x · eˣ', '(x − 1)eˣ'],
                correctIndex: 1,
                explanation: "y' = 1·eˣ + x·eˣ = (x + 1)eˣ.",
              },
              {
                id: 'q-gt1-5',
                question: "Đạo hàm của hàm hợp y = ln(x² + 1) là gì?",
                options: ['1 / (x² + 1)', '2x / (x² + 1)', '2x · ln(x² + 1)', 'x / (x² + 1)'],
                correctIndex: 1,
                explanation: "Theo quy tắc hàm hợp: (ln u)' = u' / u = 2x / (x² + 1).",
              },
            ],
          },
          {
            id: 'gt1-ch2-t2',
            courseId: 'calculus-1',
            chapterId: 'gt1-ch2',
            chapterTitle: 'Chương 2: Đạo hàm và Vi phân',
            title: 'Quy tắc L’Hôpital & Khai triển Maclaurin',
            estimatedMinutes: 45,
            prerequisites: ['Các quy tắc tính đạo hàm', 'Vô cùng bé tương đương'],
            summary:
              'Quy tắc L’Hôpital và khai triển Taylor - Maclaurin là hai công cụ mạnh nhất để xử lý mọi giới hạn dạng vô định phức tạp trong đề thi cuối kỳ.',
            keyPoints: [
              'Chỉ dùng L’Hôpital khi giới hạn có dạng 0/0 hoặc ∞/∞; với dạng 0·∞ hay 1^∞ cần biến đổi về thương trước.',
              'Ghi nhớ 5 khai triển Maclaurin cốt lõi đến bậc 3: eˣ, sin x, cos x, ln(1+x), (1+x)^α.',
              'Luôn viết kèm phần dư Peano o(xⁿ) để tránh sai bậc.',
            ],
            formulas: [
              'e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + o(x^3)',
              '\\sin x = x - \\frac{x^3}{6} + o(x^3) \\quad | \\quad \\cos x = 1 - \\frac{x^2}{2} + o(x^3)',
            ],
            example: {
              problem: 'Tính $L = \\lim_{x \\to 0} \\frac{x - \\sin x}{x^3}$.',
              steps: [
                'Khai triển Maclaurin đến bậc 3: $\\sin x = x - \\frac{x^3}{6} + o(x^3)$.',
                'Thay vào tử số: $x - \\sin x = \\frac{x^3}{6} + o(x^3)$.',
                'Chia cho $x^3$ và lấy giới hạn khi $x \\to 0$ thu được $L = \\frac{1}{6}$.',
              ],
              answer: '$L = \\frac{1}{6}$',
            },
            sourceCitation: 'Giải tích I — Tài liệu mẫu chuẩn, trang 19 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-gt1-4a',
                question: 'Khai triển Maclaurin của sin(x) đến bậc 3 là gì?',
                options: [
                  'x + x³/6 + o(x³)',
                  'x − x³/6 + o(x³)',
                  '1 − x²/2 + o(x³)',
                  'x − x²/2 + o(x³)',
                ],
                correctIndex: 1,
                explanation: 'sin x là hàm lẻ, khai triển chuẩn là x − x³/3! + o(x³) = x − x³/6 + o(x³).',
              },
            ],
            quizzes: [
              {
                id: 'q-gt1-6',
                question: 'Giá trị của lim (x → 0) [ (eˣ − 1 − x) / x² ] bằng bao nhiêu?',
                options: ['0', '1/2', '1', '2'],
                correctIndex: 1,
                explanation: 'eˣ = 1 + x + x²/2 + o(x²) nên tử số tương đương x²/2, giới hạn là 1/2.',
              },
            ],
          },
        ],
      },
      {
        id: 'gt1-ch3',
        title: 'Chương 3: Tích phân hàm một biến',
        topics: [
          {
            id: 'gt1-ch3-t1',
            courseId: 'calculus-1',
            chapterId: 'gt1-ch3',
            chapterTitle: 'Chương 3: Tích phân hàm một biến',
            title: 'Tích phân từng phần & Đổi biến số',
            estimatedMinutes: 40,
            prerequisites: ['Các quy tắc tính đạo hàm'],
            summary:
              'Hai phương pháp nền tảng để tính nguyên hàm và tích phân xác định: nhận diện vi phân để đổi biến, và chọn đúng u theo thứ tự ưu tiên khi tích phân từng phần.',
            keyPoints: [
              'Thứ tự ưu tiên đặt u trong tích phân từng phần: Logarit → Đa thức → Lượng giác → Hàm mũ.',
              'Với tích phân xác định khi đổi biến t = φ(x), nhớ đổi cả hai cận tích phân.',
            ],
            formulas: [
              '\\int u\\,dv = u\\cdot v - \\int v\\,du',
              '\\int_{a}^{b} f(\\varphi(t))\\varphi\'(t)\\,dt = \\int_{\\varphi(a)}^{\\varphi(b)} f(u)\\,du',
            ],
            example: {
              problem: 'Tính tích phân I = ∫ x · eˣ dx.',
              steps: [
                'Đặt u = x ⇒ du = dx; đặt dv = eˣ dx ⇒ v = eˣ.',
                'Áp dụng công thức từng phần: I = x·eˣ − ∫ eˣ dx.',
                'Tính nguyên hàm còn lại: I = x·eˣ − eˣ + C = (x − 1)eˣ + C.',
              ],
              answer: 'I = (x − 1)eˣ + C',
            },
            sourceCitation: 'Giải tích I — Tài liệu mẫu chuẩn, trang 28 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-gt1-5a',
                question: 'Khi tính ∫ x · ln(x) dx bằng phương pháp từng phần, nên đặt u bằng gì?',
                options: ['u = x', 'u = ln(x)', 'u = x · ln(x)', 'u = 1'],
                correctIndex: 1,
                explanation: 'Theo thứ tự ưu tiên (Logarit trước Đa thức), đặt u = ln(x) và dv = x dx.',
              },
            ],
            quizzes: [
              {
                id: 'q-gt1-7',
                question: 'Nguyên hàm của ∫ 2x · cos(x²) dx là gì?',
                options: ['sin(x²) + C', '−sin(x²) + C', '2sin(x²) + C', 'cos(x²) + C'],
                correctIndex: 0,
                explanation: 'Đặt u = x² ⇒ du = 2x dx, do đó ∫ cos(u) du = sin(x²) + C.',
              },
            ],
          },
          {
            id: 'gt1-ch3-t2',
            courseId: 'calculus-1',
            chapterId: 'gt1-ch3',
            chapterTitle: 'Chương 3: Tích phân hàm một biến',
            title: 'Tích phân suy rộng loại 1 & loại 2',
            estimatedMinutes: 40,
            prerequisites: ['Tích phân từng phần & Đổi biến số', 'Vô cùng bé tương đương'],
            summary:
              'Tích phân suy rộng có cận vô cực (loại 1) hoặc hàm không bị chặn tại một điểm (loại 2). Dùng tiêu chuẩn so sánh với hàm chuẩn 1/xᵅ để kết luận hội tụ hay phân kỳ nhanh.',
            keyPoints: [
              'Loại 1: ∫[1→+∞] (1 / xᵅ) dx hội tụ khi và chỉ khi α > 1.',
              'Loại 2: ∫[0→1] (1 / xᵅ) dx hội tụ khi và chỉ khi α < 1.',
              'Ưu tiên tiêu chuẩn so sánh tương đương khi hàm dưới dấu tích phân dương.',
            ],
            formulas: [
              '\\int_{1}^{+\\infty} \\frac{dx}{x^\\alpha} \\text{ hội tụ} \\iff \\alpha > 1',
              '\\int_{0}^{1} \\frac{dx}{x^\\alpha} \\text{ hội tụ} \\iff \\alpha < 1',
            ],
            example: {
              problem: 'Xét sự hội tụ của I = ∫[1→+∞] dx / (x² + 3x + 1).',
              steps: [
                'Với x ≥ 1, hàm f(x) = 1 / (x² + 3x + 1) > 0.',
                'Khi x → +∞, f(x) ~ 1 / x².',
                'Vì ∫[1→+∞] dx / x² hội tụ (α = 2 > 1) nên theo tiêu chuẩn so sánh tương đương, I hội tụ.',
              ],
              answer: 'Tích phân I hội tụ',
            },
            sourceCitation: 'Giải tích I — Tài liệu mẫu chuẩn, trang 35 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-gt1-6a',
                question: 'Tích phân suy rộng ∫[1→+∞] dx / √x hội tụ hay phân kỳ?',
                options: [
                  'Hội tụ vì α = 1/2 < 1',
                  'Phân kỳ vì α = 1/2 ≤ 1',
                  'Hội tụ về 2',
                  'Không xác định',
                ],
                correctIndex: 1,
                explanation: 'Với cận ra +∞, cần α > 1 để hội tụ; ở đây α = 1/2 ≤ 1 nên phân kỳ.',
              },
            ],
            quizzes: [
              {
                id: 'q-gt1-8',
                question: 'Điều kiện để ∫[0→1] dx / xᵅ hội tụ là gì?',
                options: ['α > 1', 'α ≥ 1', 'α < 1', 'α ≤ 1'],
                correctIndex: 2,
                explanation: 'Tích phân suy rộng loại 2 tại x = 0 hội tụ khi và chỉ khi α < 1.',
              },
            ],
          },
        ],
      },
      {
        id: 'gt1-ch4',
        title: 'Chương 4: Hàm nhiều biến & Cực trị',
        topics: [
          {
            id: 'gt1-ch4-t1',
            courseId: 'calculus-1',
            chapterId: 'gt1-ch4',
            chapterTitle: 'Chương 4: Hàm nhiều biến & Cực trị',
            title: 'Đạo hàm riêng & Cực trị tự do',
            estimatedMinutes: 40,
            prerequisites: ['Các quy tắc tính đạo hàm'],
            summary:
              'Tìm điểm dừng bằng cách giải hệ đạo hàm riêng cấp 1 bằng 0, sau đó xét dấu định thức Hessian Δ = AC − B² để kết luận cực đại, cực tiểu hay điểm yên ngựa.',
            keyPoints: [
              'Tính đạo hàm riêng theo x bằng cách coi y là hằng số và ngược lại.',
              'Tại điểm dừng M₀: Δ = AC − B² > 0 và A > 0 ⇒ Cực tiểu; Δ > 0 và A < 0 ⇒ Cực đại.',
              'Nếu Δ < 0 ⇒ M₀ không phải điểm cực trị (điểm yên ngựa).',
            ],
            formulas: [
              'A = f\'\'_{xx}(M_0) \\quad | \\quad B = f\'\'_{xy}(M_0) \\quad | \\quad C = f\'\'_{yy}(M_0)',
              '\\Delta = A \\cdot C - B^2',
            ],
            example: {
              problem: 'Tìm cực trị tự do của hàm z = x² + y² − 2x + 4y + 5.',
              steps: [
                "Giải hệ z'ₓ = 2x − 2 = 0 và z'ᵧ = 2y + 4 = 0 ⇒ điểm dừng M(1, −2).",
                'Tính đạo hàm riêng cấp 2: A = 2, B = 0, C = 2.',
                'Δ = AC − B² = 4 > 0 và A = 2 > 0 nên hàm đạt cực tiểu tại M(1, −2) với z_min = 0.',
              ],
              answer: 'Cực tiểu tại M(1, −2), z_min = 0',
            },
            sourceCitation: 'Giải tích I — Tài liệu mẫu chuẩn, trang 46 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-gt1-7a',
                question: 'Tại điểm dừng M₀ có A = −3, B = 1, C = −2. Kết luận nào đúng?',
                options: [
                  'Đạt cực tiểu tại M₀',
                  'Đạt cực đại tại M₀',
                  'Không có cực trị tại M₀',
                  'Chưa thể kết luận',
                ],
                correctIndex: 1,
                explanation: 'Δ = (−3)(−2) − 1² = 5 > 0 và A = −3 < 0 nên hàm đạt cực đại tại M₀.',
              },
            ],
            quizzes: [
              {
                id: 'q-gt1-9',
                question: 'Nếu tại điểm dừng M₀ có AC − B² < 0 thì M₀ là gì?',
                options: [
                  'Điểm cực đại',
                  'Điểm cực tiểu',
                  'Không phải điểm cực trị',
                  'Điểm uốn',
                ],
                correctIndex: 2,
                explanation: 'Khi Δ = AC − B² < 0, M₀ là điểm yên ngựa (không phải cực trị).',
              },
            ],
          },
        ],
      },
    ],
    essays: [
      {
        id: 'essay-gt1-1',
        chapterId: 'gt1-ch2',
        chapterTitle: 'Chương 2: Đạo hàm và Vi phân',
        title: 'Tính giới hạn bằng khai triển Maclaurin',
        points: 2.5,
        prompt:
          'Tính giới hạn L = lim (x → 0) [ (eˣ − 1 − x − x²/2) / (x − sin x) ].',
        solutionSteps: [
          'Bước 1: Khai triển Maclaurin đến bậc 3 các hàm xuất hiện: eˣ = 1 + x + x²/2 + x³/6 + o(x³) và sin x = x − x³/6 + o(x³).',
          'Bước 2: Rút gọn tử số: eˣ − 1 − x − x²/2 = x³/6 + o(x³).',
          'Bước 3: Rút gọn mẫu số: x − sin x = x³/6 + o(x³).',
          'Bước 4: Lấy thương và cho x → 0: L = (1/6) / (1/6) = 1.',
        ],
        rubric: [
          '1.0đ — Viết đúng khai triển Maclaurin của eˣ và sin x đến bậc 3 kèm o(x³).',
          '1.0đ — Thay và rút gọn chính xác tử số, mẫu số.',
          '0.5đ — Tính đúng giới hạn cuối cùng L = 1.',
        ],
      },
      {
        id: 'essay-gt1-2',
        chapterId: 'gt1-ch3',
        chapterTitle: 'Chương 3: Tích phân hàm một biến',
        title: 'Xét sự hội tụ của tích phân suy rộng',
        points: 2.5,
        prompt:
          'Xét sự hội tụ của tích phân suy rộng I = ∫[1→+∞] (x + 2) / (x³ + x + 1) dx.',
        solutionSteps: [
          'Bước 1: Nhận xét hàm dưới dấu tích phân f(x) = (x + 2) / (x³ + x + 1) > 0 với mọi x ≥ 1.',
          'Bước 2: Khi x → +∞, tìm hàm tương đương: f(x) ~ x / x³ = 1 / x².',
          'Bước 3: Ta biết ∫[1→+∞] (1 / x²) dx hội tụ vì α = 2 > 1.',
          'Bước 4: Theo tiêu chuẩn so sánh tương đương, tích phân I hội tụ.',
        ],
        rubric: [
          '0.5đ — Chỉ rõ hàm dương trên [1, +∞).',
          '1.0đ — Tìm đúng hàm tương đương 1/x² khi x → +∞.',
          '1.0đ — Dẫn đúng tiêu chuẩn so sánh và kết luận hội tụ.',
        ],
      },
      {
        id: 'essay-gt1-3',
        chapterId: 'gt1-ch4',
        chapterTitle: 'Chương 4: Hàm nhiều biến & Cực trị',
        title: 'Tìm cực trị tự do của hàm hai biến',
        points: 3.0,
        prompt:
          'Tìm cực trị tự do của hàm số z = x³ + y³ − 3xy.',
        solutionSteps: [
          "Bước 1: Giải hệ đạo hàm riêng cấp 1: z'ₓ = 3x² − 3y = 0 và z'ᵧ = 3y² − 3x = 0.",
          'Bước 2: Từ phương trình 1 có y = x², thế vào phương trình 2: x⁴ − x = 0 ⇒ x = 0 hoặc x = 1. Thu được 2 điểm dừng M₁(0, 0) và M₂(1, 1).',
          'Bước 3: Tính đạo hàm riêng cấp 2: A = 6x, B = −3, C = 6y.',
          'Bước 4: Tại M₁(0, 0): Δ = 0 − 9 = −9 < 0 ⇒ không phải cực trị. Tại M₂(1, 1): A = 6 > 0, Δ = 36 − 9 = 27 > 0 ⇒ đạt cực tiểu z_min = −1.',
        ],
        rubric: [
          '1.0đ — Tính đúng đạo hàm riêng cấp 1 và tìm đủ 2 điểm dừng (0,0), (1,1).',
          '1.0đ — Tính đúng A, B, C và biểu thức Δ = AC − B².',
          '1.0đ — Kết luận chính xác cho cả hai điểm dừng.',
        ],
      },
    ],
  },
  {
    id: 'linear-algebra',
    title: 'Đại số',
    shortTitle: 'Đại số',
    code: 'MI1141 · HUST',
    symbol: 'Σ',
    theme: 'purple',
    accentColor: '#9B6BFF',
    examDaysFromNow: 18,
    description:
      'Đề cương ôn thi Đại số tuyến tính đại cương: Ma trận & Định thức, Hệ phương trình tuyến tính, Không gian vectơ, và Chéo hóa ma trận.',
    chapters: [
      {
        id: 'ds-ch1',
        title: 'Chương 1: Ma trận & Định thức',
        topics: [
          {
            id: 'ds-ch1-t1',
            courseId: 'linear-algebra',
            chapterId: 'ds-ch1',
            chapterTitle: 'Chương 1: Ma trận & Định thức',
            title: 'Phép toán ma trận & Ma trận nghịch đảo',
            estimatedMinutes: 40,
            prerequisites: ['Số thực & phép toán đại số cơ bản'],
            summary:
              'Ma trận vuông A khả nghịch khi và chỉ khi det(A) ≠ 0. Phương pháp Gauss-Jordan biến đổi [A | I] về [I | A⁻¹] là cách ít nhầm lẫn nhất trong bài thi.',
            keyPoints: [
              'Phép nhân ma trận không giao hoán: AB ≠ BA nói chung.',
              'Nghịch đảo của tích đổi ngược thứ tự: (AB)⁻¹ = B⁻¹A⁻¹.',
              'Chuyển vị của tích cũng đổi ngược thứ tự: (AB)ᵀ = BᵀAᵀ.',
            ],
            formulas: [
              'A \\text{ khả nghịch} \\iff \\det(A) \\neq 0',
              '(AB)^{-1} = B^{-1}A^{-1} \\quad | \\quad A^{-1} = \\frac{1}{\\det(A)} \\operatorname{adj}(A)',
            ],
            example: {
              problem: 'Cho A = [[2, 1], [5, 3]]. Tìm ma trận nghịch đảo A⁻¹.',
              steps: [
                'Tính định thức det(A) = 2·3 − 1·5 = 1 ≠ 0 ⇒ A khả nghịch.',
                'Áp dụng công thức ma trận cấp 2: đổi chỗ đường chéo chính, đổi dấu đường chéo phụ.',
                'Thu được A⁻¹ = [[3, −1], [−5, 2]]. Kiểm tra lại A·A⁻¹ = I₂.',
              ],
              answer: 'A⁻¹ = [[3, −1], [−5, 2]]',
            },
            sourceCitation: 'Đại số — Tài liệu mẫu chuẩn, trang 5 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-ds-1a',
                question: 'Điều kiện cần và đủ để ma trận vuông A cấp n khả nghịch là gì?',
                options: [
                  'det(A) = 0',
                  'det(A) ≠ 0',
                  'A là ma trận đối xứng',
                  'Mọi phần tử khác 0',
                ],
                correctIndex: 1,
                explanation: 'Ma trận vuông A khả nghịch ⇔ det(A) ≠ 0 (tương đương r(A) = n).',
              },
              {
                id: 'qc-ds-1b',
                question: 'Với A, B vuông khả nghịch cùng cấp, (AB)⁻¹ bằng gì?',
                options: ['A⁻¹B⁻¹', 'B⁻¹A⁻¹', '(BA)⁻¹', 'AᵀBᵀ'],
                correctIndex: 1,
                explanation: '(AB)(B⁻¹A⁻¹) = A(BB⁻¹)A⁻¹ = I nên (AB)⁻¹ = B⁻¹A⁻¹.',
              },
            ],
            quizzes: [
              {
                id: 'q-ds-1',
                question: 'Cho ma trận vuông A cấp 3 có det(A) = 5. Giá trị det(2A) là bao nhiêu?',
                options: ['10', '20', '40', '80'],
                correctIndex: 2,
                explanation: 'det(kA) = kⁿ · det(A) = 2³ · 5 = 40.',
              },
            ],
          },
          {
            id: 'ds-ch1-t2',
            courseId: 'linear-algebra',
            chapterId: 'ds-ch1',
            chapterTitle: 'Chương 1: Ma trận & Định thức',
            title: 'Tính định thức & Hạng của ma trận',
            estimatedMinutes: 35,
            prerequisites: ['Phép toán ma trận & Ma trận nghịch đảo'],
            summary:
              'Dùng phép biến đổi sơ cấp đưa ma trận về dạng bậc thang để đọc trực tiếp hạng r(A) hoặc tính nhanh định thức bằng tích các phần tử trên đường chéo chính.',
            keyPoints: [
              'Đổi chỗ hai hàng làm đổi dấu định thức; cộng bội một hàng vào hàng khác không làm đổi định thức.',
              'Hạng r(A) là số hàng khác 0 sau khi khử Gauss về dạng bậc thang.',
            ],
            formulas: [
              '\\det(AB) = \\det(A)\\cdot\\det(B) \\quad | \\quad \\det(A^T) = \\det(A)',
              '\\det(kA) = k^n \\cdot \\det(A)',
            ],
            example: {
              problem: 'Tính det(A) với ma trận tam giác trên có đường chéo chính (2, −3, 4).',
              steps: [
                'Định thức của ma trận tam giác bằng tích các phần tử trên đường chéo chính.',
                'det(A) = 2 · (−3) · 4 = −24.',
              ],
              answer: 'det(A) = −24',
            },
            sourceCitation: 'Đại số — Tài liệu mẫu chuẩn, trang 12 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-ds-2a',
                question: 'Nếu đổi chỗ hai hàng bất kỳ của ma trận vuông A thì det(A) thay đổi thế nào?',
                options: ['Không đổi', 'Đổi dấu', 'Gấp đôi', 'Bằng 0'],
                correctIndex: 1,
                explanation: 'Tính chất cơ bản: hoán vị hai hàng (hoặc hai cột) làm định thức đổi dấu.',
              },
            ],
            quizzes: [
              {
                id: 'q-ds-2',
                question: 'Nếu ma trận vuông A có hai hàng tỉ lệ với nhau thì det(A) bằng bao nhiêu?',
                options: ['1', '−1', '0', 'Không xác định'],
                correctIndex: 2,
                explanation: 'Hai hàng tỉ lệ dẫn tới một hàng có thể khử về 0 nên det(A) = 0.',
              },
            ],
          },
        ],
      },
      {
        id: 'ds-ch2',
        title: 'Chương 2: Hệ phương trình tuyến tính',
        topics: [
          {
            id: 'ds-ch2-t1',
            courseId: 'linear-algebra',
            chapterId: 'ds-ch2',
            chapterTitle: 'Chương 2: Hệ phương trình tuyến tính',
            title: 'Định lý Kronecker-Capelli & Khử Gauss',
            estimatedMinutes: 40,
            prerequisites: ['Tính định thức & Hạng của ma trận'],
            summary:
              'Định lý Kronecker-Capelli phân loại hoàn toàn số nghiệm của hệ AX = B dựa trên so sánh hạng ma trận hệ số r(A) và hạng ma trận mở rộng r(Ā).',
            keyPoints: [
              'Hệ có nghiệm ⇔ r(A) = r(Ā).',
              'Nếu r(A) = r(Ā) = n (số ẩn) ⇒ nghiệm duy nhất.',
              'Nếu r(A) = r(Ā) = r < n ⇒ vô số nghiệm phụ thuộc (n − r) tham số tự do.',
            ],
            formulas: [
              'r(A) < r(Ā) ⇒ Vô nghiệm',
              'r(A) = r(Ā) = n ⇒ Nghiệm duy nhất  |  < n ⇒ Vô số nghiệm',
            ],
            example: {
              problem: 'Hệ thuần nhất AX = 0 gồm 4 ẩn có r(A) = 2. Hỏi số chiều không gian nghiệm?',
              steps: [
                'Hệ thuần nhất luôn có nghiệm (ít nhất nghiệm tầm thường X = 0).',
                'Số ẩn tự do = n − r(A) = 4 − 2 = 2.',
                'Vậy không gian nghiệm có số chiều bằng 2.',
              ],
              answer: 'dim(W) = 2',
            },
            sourceCitation: 'Đại số — Tài liệu mẫu chuẩn, trang 21 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-ds-3a',
                question: 'Hệ 3 phương trình 3 ẩn có r(A) = 2 và r(Ā) = 3 thì hệ thế nào?',
                options: ['Vô nghiệm', 'Nghiệm duy nhất', 'Vô số nghiệm', 'Chỉ có nghiệm 0'],
                correctIndex: 0,
                explanation: 'Vì r(A) = 2 ≠ r(Ā) = 3 nên hệ vô nghiệm.',
              },
            ],
            quizzes: [
              {
                id: 'q-ds-3',
                question: 'Hệ thuần nhất AX = 0 với A vuông cấp n có nghiệm không tầm thường khi nào?',
                options: ['det(A) ≠ 0', 'det(A) = 0', 'r(A) = n', 'A = I'],
                correctIndex: 1,
                explanation: 'Hệ thuần nhất có nghiệm khác 0 ⇔ r(A) < n ⇔ det(A) = 0.',
              },
            ],
          },
        ],
      },
      {
        id: 'ds-ch3',
        title: 'Chương 3: Không gian vectơ & Ánh xạ tuyến tính',
        topics: [
          {
            id: 'ds-ch3-t1',
            courseId: 'linear-algebra',
            chapterId: 'ds-ch3',
            chapterTitle: 'Chương 3: Không gian vectơ & Ánh xạ tuyến tính',
            title: 'Độc lập tuyến tính, Cơ sở & Số chiều',
            estimatedMinutes: 40,
            prerequisites: ['Định lý Kronecker-Capelli & Khử Gauss'],
            summary:
              'Hệ n vectơ trong ℝⁿ là một cơ sở khi và chỉ khi ma trận lập từ tọa độ các vectơ đó có định thức khác 0.',
            keyPoints: [
              'Trong ℝⁿ, mọi hệ nhiều hơn n vectơ đều phụ thuộc tuyến tính.',
              'Số vectơ trong một cơ sở bất kỳ của không gian V chính là số chiều dim(V).',
              'Định lý hạng - số khuyết cho ánh xạ tuyến tính f: V → W: dim(Ker f) + dim(Im f) = dim(V).',
            ],
            formulas: [
              'dim(Ker f) + dim(Im f) = dim(V)',
              '[x]_B = P⁻¹ · [x]_E  (công thức đổi tọa độ)',
            ],
            example: {
              problem: 'Xét hệ 2 vectơ u = (1, 2) và v = (3, 5) trong ℝ² có lập thành cơ sở không?',
              steps: [
                'Lập ma trận từ tọa độ 2 vectơ: A = [[1, 3], [2, 5]].',
                'Tính det(A) = 1·5 − 3·2 = −1 ≠ 0.',
                'Hệ gồm 2 vectơ độc lập tuyến tính trong ℝ² nên lập thành một cơ sở.',
              ],
              answer: 'Có, {u, v} là một cơ sở của ℝ²',
            },
            sourceCitation: 'Đại số — Tài liệu mẫu chuẩn, trang 31 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-ds-4a',
                question: 'Cho ánh xạ tuyến tính f: ℝ⁵ → ℝ³ có dim(Im f) = 3. Khi đó dim(Ker f) bằng bao nhiêu?',
                options: ['0', '2', '3', '5'],
                correctIndex: 1,
                explanation: 'dim(Ker f) = dim(ℝ⁵) − dim(Im f) = 5 − 3 = 2.',
              },
            ],
            quizzes: [
              {
                id: 'q-ds-4',
                question: 'Trong ℝ³, một hệ gồm 4 vectơ bất kỳ luôn có tính chất nào?',
                options: [
                  'Độc lập tuyến tính',
                  'Phụ thuộc tuyến tính',
                  'Là cơ sở của ℝ³',
                  'Trực giao từng đôi một',
                ],
                correctIndex: 1,
                explanation: 'Số vectơ (4) lớn hơn số chiều không gian (3) nên luôn phụ thuộc tuyến tính.',
              },
            ],
          },
        ],
      },
      {
        id: 'ds-ch4',
        title: 'Chương 4: Trị riêng, Vectơ riêng & Chéo hóa',
        topics: [
          {
            id: 'ds-ch4-t1',
            courseId: 'linear-algebra',
            chapterId: 'ds-ch4',
            chapterTitle: 'Chương 4: Trị riêng, Vectơ riêng & Chéo hóa',
            title: 'Tìm trị riêng, vectơ riêng & Chéo hóa ma trận',
            estimatedMinutes: 45,
            prerequisites: ['Tính định thức & Hạng của ma trận', 'Độc lập tuyến tính, Cơ sở & Số chiều'],
            summary:
              'Giải phương trình đặc trưng det(A − λI) = 0 để tìm trị riêng λ, sau đó giải hệ thuần nhất (A − λI)X = 0 để tìm các vectơ riêng độc lập tuyến tính lập nên ma trận chuyển P.',
            keyPoints: [
              'Tổng các trị riêng bằng vết tr(A); tích các trị riêng bằng det(A).',
              'Nếu ma trận cấp n có n trị riêng thực phân biệt thì chắc chắn chéo hóa được.',
              'Khi A = P D P⁻¹ thì lũy thừa tính nhanh: Aᵏ = P Dᵏ P⁻¹.',
            ],
            formulas: [
              '\\det(A - \\lambda I) = 0 \\quad | \\quad (A - \\lambda I)X = 0',
              'A = P D P^{-1} \\implies A^k = P D^k P^{-1}',
            ],
            example: {
              problem: 'Tìm trị riêng của ma trận A = [[4, 1], [0, 2]].',
              steps: [
                'Lập đa thức đặc trưng det(A − λI) = (4 − λ)(2 − λ) = 0.',
                'Giải ra hai trị riêng phân biệt λ₁ = 4 và λ₂ = 2.',
                'Kiểm tra nhanh: λ₁ + λ₂ = 6 = tr(A), λ₁·λ₂ = 8 = det(A).',
              ],
              answer: 'λ₁ = 4, λ₂ = 2',
            },
            sourceCitation: 'Đại số — Tài liệu mẫu chuẩn, trang 42 · De_cuong_HUST.pdf',
            quickChecks: [
              {
                id: 'qc-ds-5a',
                question: 'Nếu ma trận A cấp 2 có trị riêng λ₁ = 3 và λ₂ = −2 thì vết tr(A) và det(A) lần lượt là?',
                options: ['1 và −6', '−1 và 6', '5 và −6', '1 và 6'],
                correctIndex: 0,
                explanation: 'tr(A) = λ₁ + λ₂ = 1; det(A) = λ₁ · λ₂ = −6.',
              },
            ],
            quizzes: [
              {
                id: 'q-ds-5',
                question: 'Phương trình đặc trưng để tìm trị riêng λ của ma trận vuông A là gì?',
                options: [
                  'det(A + λI) = 0',
                  'det(A − λI) = 0',
                  'A − λI = 0',
                  'det(A) = λ',
                ],
                correctIndex: 1,
                explanation: 'Trị riêng λ là nghiệm của phương trình đặc trưng det(A − λI) = 0.',
              },
            ],
          },
        ],
      },
    ],
    essays: [
      {
        id: 'essay-ds-1',
        chapterId: 'ds-ch2',
        chapterTitle: 'Chương 2: Hệ phương trình tuyến tính',
        title: 'Biện luận nghiệm hệ phương trình theo tham số m',
        points: 3.0,
        prompt:
          'Tìm tham số m để hệ phương trình: x + y + z = 1; 2x + 3y + mz = 3; x + my + 3z = 2 có nghiệm duy nhất.',
        solutionSteps: [
          'Bước 1: Lập ma trận hệ số A = [[1, 1, 1], [2, 3, m], [1, m, 3]].',
          'Bước 2: Biến đổi sơ cấp (h₂ − 2h₁, h₃ − h₁) thu được det(A) = det([[1, 1, 1], [0, 1, m−2], [0, m−1, 2]]).',
          'Bước 3: Khai triển cột 1: det(A) = 2 − (m − 1)(m − 2) = −m² + 3m.',
          'Bước 4: Hệ có nghiệm duy nhất ⇔ det(A) ≠ 0 ⇔ m ≠ 0 và m ≠ 3.',
        ],
        rubric: [
          '1.0đ — Lập đúng ma trận hệ số A và biến đổi đưa về dạng tam giác/khai triển đúng.',
          '1.0đ — Rút gọn chính xác det(A) = −m² + 3m.',
          '1.0đ — Nêu đúng điều kiện det(A) ≠ 0 và kết luận m ≠ 0, m ≠ 3.',
        ],
      },
      {
        id: 'essay-ds-2',
        chapterId: 'ds-ch4',
        chapterTitle: 'Chương 4: Trị riêng, Vectơ riêng & Chéo hóa',
        title: 'Chéo hóa ma trận vuông cấp 2',
        points: 3.0,
        prompt:
          'Tìm ma trận khả nghịch P và ma trận đường chéo D sao cho P⁻¹AP = D với A = [[3, 1], [0, 2]].',
        solutionSteps: [
          'Bước 1: Giải det(A − λI) = (3 − λ)(2 − λ) = 0 ⇒ λ₁ = 3, λ₂ = 2.',
          'Bước 2: Với λ₁ = 3, giải (A − 3I)X = 0 ⇒ v₁ = (1, 0)ᵀ.',
          'Bước 3: Với λ₂ = 2, giải (A − 2I)X = 0 ⇒ x₁ + x₂ = 0 ⇒ v₂ = (1, −1)ᵀ.',
          'Bước 4: Lập P = [[1, 1], [0, −1]] và D = diag(3, 2).',
        ],
        rubric: [
          '1.0đ — Tìm đúng 2 trị riêng λ₁ = 3 và λ₂ = 2.',
          '1.0đ — Tìm đúng 2 vectơ riêng tương ứng v₁, v₂.',
          '1.0đ — Ghép đúng thứ tự cột của P tương ứng với đường chéo D.',
        ],
      },
    ],
  },
];

export const COMPLETED_TOPICS_STORAGE_KEY = 'miulearn_completed_topics_v1';

const DEFAULT_COMPLETED_TOPIC_IDS = [
  'gt1-ch1-t1',
  'gt1-ch1-t2',
];

export function loadCompletedTopicIds(): Set<string> {
  try {
    const raw = localStorage.getItem(COMPLETED_TOPICS_STORAGE_KEY);
    if (!raw) return new Set(DEFAULT_COMPLETED_TOPIC_IDS);
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((v): v is string => typeof v === 'string'));
    }
    return new Set(DEFAULT_COMPLETED_TOPIC_IDS);
  } catch {
    return new Set(DEFAULT_COMPLETED_TOPIC_IDS);
  }
}

export function saveCompletedTopicIds(ids: Set<string>): void {
  try {
    localStorage.setItem(
      COMPLETED_TOPICS_STORAGE_KEY,
      JSON.stringify(Array.from(ids))
    );
  } catch {
    // Ignore storage errors
  }
}

export function markTopicCompleted(topicId: string): Set<string> {
  const next = loadCompletedTopicIds();
  next.add(topicId);
  saveCompletedTopicIds(next);
  return next;
}

export function getRichCourseById(courseId: string | undefined): RichCourse {
  return (
    MIU_COURSES.find((c) => c.id === courseId) ?? MIU_COURSES[0]
  );
}

export function getAllTopicsOfCourse(course: RichCourse): RichTopic[] {
  return course.chapters.flatMap((ch) => ch.topics);
}

export function findTopicInCourse(
  course: RichCourse,
  topicId: string | undefined
): RichTopic | null {
  const all = getAllTopicsOfCourse(course);
  return all.find((t) => t.id === topicId) ?? all[0] ?? null;
}

export function toCourseData(rich: RichCourse): CourseData {
  return {
    id: rich.id,
    title: rich.title,
    description: rich.description,
    aiGenerated: false,
    chapters: rich.chapters.map((ch) => ({
      id: ch.id,
      title: ch.title,
      lessons: ch.topics.map((t) => ({
        id: t.id,
        chapterId: t.chapterId,
        chapterTitle: t.chapterTitle,
        title: t.title,
        baseMinutes: t.estimatedMinutes,
        keyPoints: t.keyPoints,
        quizzes: [...t.quickChecks, ...t.quizzes],
      })),
    })),
  };
}
