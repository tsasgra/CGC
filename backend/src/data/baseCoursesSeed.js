/**
 * Pre-processed & verified sample catalog for the 3 core HUST Mathematics courses:
 * - Giải tích 1 (GT1): 3 chapters, 12 topics (matches Screen 01-05 mockups)
 * - Đại số (DS): 3 chapters, 9 topics
 * - Giải tích 2 (GT2): 3 chapters, 9 topics
 *
 * Compatible with Role 2's `docs/schema-examples/*.sample.json` contract.
 * All LaTeX formulas are KaTeX-safe ($...$ inline, $$...$$ block).
 */

export const BASE_COURSES_SEED = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    code: 'GT1',
    title: 'Giải tích 1',
    symbol: '∫',
    accentColor: '#2563EB',
    subject: 'Toán đại cương',
    description: 'Hàm số một biến, giới hạn, liên tục, đạo hàm, vi phân, nguyên hàm và tích phân.',
    pdfUrl: 'https://storage.miulearn.local/shared-pdfs/giai-tich-1.pdf',
    storagePath: 'shared-pdfs/giai-tich-1.pdf',
    chapters: [
      {
        id: 'gt1-ch1',
        code: '1',
        title: 'Chương 1. Hàm số và giới hạn',
        order: 1,
        topics: [
          {
            id: 'gt1-1.1',
            code: '1.1',
            title: 'Hàm số, tập xác định và tính chất cơ bản',
            estimatedMinutes: 30,
            prerequisites: [],
            sourcePages: [1, 2, 3],
            isExamFocus: false,
            summaryMarkdownLaTeX:
              'Hàm số $f: D \\to \\mathbb{R}$ gán mỗi giá trị $x \\in D$ với duy nhất một giá trị $y = f(x)$. Cần nắm vững cách tìm miền xác định $D$, tính chẵn/lẻ, đơn điệu, bị chặn và hàm ngược.',
            keyFormulasLaTeX: [
              'f(-x) = f(x) \\; (\\text{chẵn}), \\quad f(-x) = -f(x) \\; (\\text{lẻ})',
              'y = f(x) \\iff x = f^{-1}(y)'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tìm tập xác định của hàm số $y = \\sqrt{4 - x^2} + \\ln(x - 1)$.',
                stepsLaTeX: [
                  'Điều kiện để căn thức có nghĩa: $4 - x^2 \\ge 0 \\iff -2 \\le x \\le 2$.',
                  'Điều kiện để hàm logarit có nghĩa: $x - 1 > 0 \\iff x > 1$.',
                  'Giao hai điều kiện ta thu được $1 < x \\le 2$.'
                ],
                finalAnswerLaTeX: '$D = (1, 2]$'
              }
            ],
            commonMistakesLaTeX: [
              'Quên điều kiện biểu thức trong $\\ln(\\cdot)$ phải dương ngặt ($> 0$, không lấy dấu $=$).'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 2',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 2,
                scope: 'shared',
                excerpt: 'Miền xác định tự nhiên của hàm số là tập hợp tất cả các giá trị thực x làm biểu thức có nghĩa.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-1.1-1',
                type: 'mcq',
                promptLaTeX: 'Tập xác định của hàm số $y = \\ln(3 - x)$ là gì?',
                optionsLaTeX: ['$(-\\infty, 3)$', '$(-\\infty, 3]$', '$(3, +\\infty)$', '$\\mathbb{R} \\setminus \\{3\\}$'],
                hintLaTeX: 'Biểu thức bên trong hàm logarit tự nhiên cần thỏa mãn điều kiện gì?',
                correctAnswerLaTeX: '$(-\\infty, 3)$',
                explanationLaTeX: 'Ta cần $3 - x > 0 \\iff x < 3$, suy ra $D = (-\\infty, 3)$.'
              },
              {
                id: 'q-gt1-1.1-2',
                type: 'mcq',
                promptLaTeX: 'Hàm số nào sau đây là hàm số lẻ trên $\\mathbb{R}$?',
                optionsLaTeX: ['$f(x) = x^2 + 1$', '$f(x) = x^3 - \\sin x$', '$f(x) = \\cos x$', '$f(x) = e^x$'],
                hintLaTeX: 'Thay $x$ bởi $-x$ và kiểm tra xem $f(-x) = -f(x)$ có đúng không.',
                correctAnswerLaTeX: '$f(x) = x^3 - \\sin x$',
                explanationLaTeX: 'Với $f(x) = x^3 - \\sin x$, ta có $f(-x) = (-x)^3 - \\sin(-x) = -x^3 + \\sin x = -f(x)$.'
              },
              {
                id: 'q-gt1-1.1-3',
                type: 'true_false',
                promptLaTeX: 'Hàm số $y = x^2$ trên toàn bộ $\\mathbb{R}$ có hàm ngược duy nhất.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'Kiểm tra xem hàm $y = x^2$ có đơn ánh trên $\\mathbb{R}$ hay không (ví dụ $x = 1$ và $x = -1$).',
                correctAnswerLaTeX: 'Sai',
                explanationLaTeX: 'Vì $f(1) = f(-1) = 1$, hàm không đơn ánh trên $\\mathbb{R}$ nên không có hàm ngược toàn cục.'
              }
            ]
          },
          {
            id: 'gt1-1.2',
            code: '1.2',
            title: 'Giới hạn dãy số và giới hạn hàm số',
            estimatedMinutes: 35,
            prerequisites: ['gt1-1.1'],
            sourcePages: [4, 5, 6],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Giới hạn mô tả xu hướng của $f(x)$ khi $x \\to x_0$. Cần nhận diện 7 dạng vô định cơ bản ($\\frac{0}{0}, \\frac{\\infty}{\\infty}, 0 \\cdot \\infty, \\infty - \\infty, 1^\\infty, 0^0, \\infty^0$) và vận dụng hai giới hạn cơ bản.',
            keyFormulasLaTeX: [
              '\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1',
              '\\lim_{x \\to \\infty} \\left(1 + \\frac{1}{x}\\right)^x = e'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính giới hạn $L = \\lim_{x \\to 0} \\frac{\\sin 3x}{5x}$.',
                stepsLaTeX: [
                  'Viết lại biểu thức để làm xuất hiện $\\frac{\\sin 3x}{3x}$: $\\frac{\\sin 3x}{5x} = \\frac{3}{5} \\cdot \\frac{\\sin 3x}{3x}$.',
                  'Khi $x \\to 0$ thì $3x \\to 0$, nên $\\lim_{x \\to 0} \\frac{\\sin 3x}{3x} = 1$.'
                ],
                finalAnswerLaTeX: '$L = \\frac{3}{5}$'
              }
            ],
            commonMistakesLaTeX: [
              'Áp dụng $\\lim \\frac{\\sin x}{x} = 1$ khi $x \\to \\infty$ (thực tế chỉ đúng khi $x \\to 0$).'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 4',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 4,
                scope: 'shared',
                excerpt: 'Hai giới hạn cơ bản làm nền tảng cho các phép khử dạng vô định lượng giác và mũ.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-1.2-1',
                type: 'mcq',
                promptLaTeX: 'Tính $\\lim_{x \\to 0} \\frac{\\sin 4x}{2x}$.',
                optionsLaTeX: ['$0$', '$\\frac{1}{2}$', '$2$', '$4$'],
                hintLaTeX: 'Nhân và chia mẫu với $2$ để xuất hiện dạng $\\frac{\\sin u}{u}$ với $u = 4x$.',
                correctAnswerLaTeX: '$2$',
                explanationLaTeX: '$\\lim_{x \\to 0} \\frac{\\sin 4x}{2x} = 2 \\lim_{x \\to 0} \\frac{\\sin 4x}{4x} = 2$.'
              },
              {
                id: 'q-gt1-1.2-2',
                type: 'mcq',
                promptLaTeX: 'Tính $\\lim_{x \\to +\\infty} \\left(1 + \\frac{2}{x}\\right)^x$.',
                optionsLaTeX: ['$1$', '$e$', '$e^2$', '$+\\infty$'],
                hintLaTeX: 'Đưa số mũ về dạng $\\left(\\frac{x}{2}\\right) \\cdot 2$ rồi dùng giới hạn cơ bản của $e$.',
                correctAnswerLaTeX: '$e^2$',
                explanationLaTeX: '$\\lim_{x \\to +\\infty} \\left[\\left(1 + \\frac{2}{x}\\right)^{x/2}\\right]^2 = e^2$.'
              },
              {
                id: 'q-gt1-1.2-3',
                type: 'mcq',
                promptLaTeX: 'Tính $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$.',
                optionsLaTeX: ['$0$', '$2$', '$4$', 'Không tồn tại'],
                hintLaTeX: 'Phân tích tử số theo hằng đẳng thức $a^2 - b^2$ để rút gọn nhân tử $(x - 2)$.',
                correctAnswerLaTeX: '$4$',
                explanationLaTeX: '$\\frac{x^2 - 4}{x - 2} = x + 2 \\to 4$ khi $x \\to 2$.'
              }
            ]
          },
          {
            id: 'gt1-1.3',
            code: '1.3',
            title: 'Vô cùng bé, vô cùng lớn và thay thế tương đương',
            estimatedMinutes: 35,
            prerequisites: ['gt1-1.2'],
            sourcePages: [7, 8, 9],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Khi $x \\to 0$, các hàm số tiến về $0$ được gọi là vô cùng bé (VCB). Trong phép tính giới hạn của **tích và thương**, ta được phép thay thế VCB bằng VCB tương đương để rút gọn cực nhanh.',
            keyFormulasLaTeX: [
              '\\sin x \\sim x, \\quad \\tan x \\sim x, \\quad 1 - \\cos x \\sim \\frac{x^2}{2} \\; (x \\to 0)',
              'e^x - 1 \\sim x, \\quad \\ln(1 + x) \\sim x, \\quad (1+x)^\\alpha - 1 \\sim \\alpha x \\; (x \\to 0)'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính $L = \\lim_{x \\to 0} \\frac{1 - \\cos 2x}{x \\cdot \\ln(1 + 3x)}$.',
                stepsLaTeX: [
                  'Khi $x \\to 0$: $1 - \\cos 2x \\sim \\frac{(2x)^2}{2} = 2x^2$.',
                  'Mẫu số: $\\ln(1 + 3x) \\sim 3x$, suy ra $x \\ln(1 + 3x) \\sim 3x^2$.',
                  'Thay thế trong thương: $L = \\lim_{x \\to 0} \\frac{2x^2}{3x^2} = \\frac{2}{3}$.'
                ],
                finalAnswerLaTeX: '$L = \\frac{2}{3}$'
              }
            ],
            commonMistakesLaTeX: [
              'Thay thế VCB tương đương trong **tổng hoặc hiệu** (ví dụ $\\tan x - \\sin x$ không được thay thành $x - x = 0$).'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 8',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 8,
                scope: 'shared',
                excerpt: 'Quy tắc thay thế vô cùng bé tương đương chỉ áp dụng trực tiếp cho nhân tử trong tích hoặc thương.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-1.3-1',
                type: 'mcq',
                promptLaTeX: 'Khi $x \\to 0$, biểu thức $1 - \\cos x$ tương đương với vô cùng bé nào?',
                optionsLaTeX: ['$x$', '$\\frac{x}{2}$', '$\\frac{x^2}{2}$', '$x^2$'],
                hintLaTeX: 'Dùng công thức hạ bậc $1 - \\cos x = 2\\sin^2(x/2)$ rồi thay $\\sin u \\sim u$.',
                correctAnswerLaTeX: '$\\frac{x^2}{2}$',
                explanationLaTeX: '$1 - \\cos x = 2\\sin^2\\frac{x}{2} \\sim 2\\left(\\frac{x}{2}\\right)^2 = \\frac{x^2}{2}$.'
              },
              {
                id: 'q-gt1-1.3-2',
                type: 'mcq',
                promptLaTeX: 'Tính $\\lim_{x \\to 0} \\frac{e^{2x} - 1}{\\ln(1 + 5x)}$.',
                optionsLaTeX: ['$\\frac{2}{5}$', '$\\frac{5}{2}$', '$1$', '$0$'],
                hintLaTeX: 'Áp dụng $e^u - 1 \\sim u$ và $\\ln(1 + v) \\sim v$ khi $u, v \\to 0$.',
                correctAnswerLaTeX: '$\\frac{2}{5}$',
                explanationLaTeX: 'Tử $\\sim 2x$, mẫu $\\sim 5x$, nên giới hạn bằng $\\frac{2}{5}$.'
              },
              {
                id: 'q-gt1-1.3-3',
                type: 'true_false',
                promptLaTeX: 'Có thể luôn thay thế VCB tương đương trực tiếp trong một hiệu hai hàm số.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'Nhớ lại ví dụ kinh điển $\\lim_{x\\to 0} \\frac{\\tan x - \\sin x}{x^3}$.',
                correctAnswerLaTeX: 'Sai',
                explanationLaTeX: 'Thay thế trong tổng/hiệu dễ làm triệt tiêu bậc thấp và gây sai kết quả; chỉ an toàn trong tích/thương.'
              }
            ]
          },
          {
            id: 'gt1-1.4',
            code: '1.4',
            title: 'Hàm số liên tục và phân loại điểm gián đoạn',
            estimatedMinutes: 35,
            prerequisites: ['gt1-1.2'],
            sourcePages: [10, 11, 12],
            isExamFocus: false,
            summaryMarkdownLaTeX:
              'Hàm số $f(x)$ liên tục tại $x_0$ nếu $\\lim_{x \\to x_0^-} f(x) = \\lim_{x \\to x_0^+} f(x) = f(x_0)$. Điểm gián đoạn được chia thành **loại 1** (bỏ được hoặc bước nhảy) và **loại 2** (ít nhất một giới hạn một phía không tồn tại hữu hạn).',
            keyFormulasLaTeX: [
              '\\lim_{x \\to x_0^-} f(x) = \\lim_{x \\to x_0^+} f(x) = f(x_0)'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tìm $a$ để hàm $f(x) = \\begin{cases} \\frac{\\sin 2x}{x}, & x \\ne 0 \\\\ a, & x = 0 \\end{cases}$ liên tục tại $x = 0$.',
                stepsLaTeX: [
                  'Tính giới hạn khi $x \\to 0$: $\\lim_{x \\to 0} \\frac{\\sin 2x}{x} = 2$.',
                  'Để hàm liên tục tại $x = 0$, cần $f(0) = \\lim_{x \\to 0} f(x) \\implies a = 2$.'
                ],
                finalAnswerLaTeX: '$a = 2$'
              }
            ],
            commonMistakesLaTeX: [
              'Quên tách giới hạn trái và giới hạn phải đối với hàm chứa $|x - x_0|$ hoặc $e^{1/x}$.'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 10',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 10,
                scope: 'shared',
                excerpt: 'Điều kiện cần và đủ để hàm số liên tục tại x0 là giới hạn trái, giới hạn phải và giá trị tại x0 đều bằng nhau.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-1.4-1',
                type: 'mcq',
                promptLaTeX: 'Điểm $x = 0$ của hàm $f(x) = \\frac{\\sin x}{x}$ (không xác định tại $0$) là điểm gián đoạn loại nào?',
                optionsLaTeX: ['Loại 1 bỏ được', 'Loại 1 bước nhảy', 'Loại 2', 'Hàm liên tục tại 0'],
                hintLaTeX: 'Tính giới hạn trái và giới hạn phải tại $x = 0$, xem chúng có bằng nhau và hữu hạn không.',
                correctAnswerLaTeX: 'Loại 1 bỏ được',
                explanationLaTeX: 'Vì $\\lim_{x \\to 0^-} f(x) = \\lim_{x \\to 0^+} f(x) = 1$ hữu hạn, nên $x = 0$ là điểm gián đoạn bỏ được.'
              },
              {
                id: 'q-gt1-1.4-2',
                type: 'mcq',
                promptLaTeX: 'Tìm $m$ để $f(x) = \\begin{cases} x^2 + m, & x \\ge 1 \\\\ 3x - 1, & x < 1 \\end{cases}$ liên tục tại $x = 1$.',
                optionsLaTeX: ['$m = 0$', '$m = 1$', '$m = 2$', '$m = -1$'],
                hintLaTeX: 'Cho giới hạn trái $\\lim_{x\\to 1^-} f(x)$ bằng $f(1)$.',
                correctAnswerLaTeX: '$m = 1$',
                explanationLaTeX: 'Giới hạn trái là $3(1) - 1 = 2$, giá trị $f(1) = 1 + m$. Cần $1 + m = 2 \\implies m = 1$.'
              },
              {
                id: 'q-gt1-1.4-3',
                type: 'mcq',
                promptLaTeX: 'Tại $x = 0$, hàm $g(x) = \\frac{1}{x}$ có điểm gián đoạn thuộc loại nào?',
                optionsLaTeX: ['Loại 1 bỏ được', 'Loại 1 bước nhảy', 'Loại 2', 'Không phải điểm gián đoạn'],
                hintLaTeX: 'Kiểm tra xem $\\lim_{x \\to 0^+} \\frac{1}{x}$ có hữu hạn không.',
                correctAnswerLaTeX: 'Loại 2',
                explanationLaTeX: 'Vì $\\lim_{x \\to 0^+} \\frac{1}{x} = +\\infty$ không hữu hạn, đây là gián đoạn loại 2.'
              }
            ]
          }
        ]
      },
      {
        id: 'gt1-ch2',
        code: '2',
        title: 'Chương 2. Đạo hàm và vi phân',
        order: 2,
        topics: [
          {
            id: 'gt1-2.1',
            code: '2.1',
            title: 'Định nghĩa và ý nghĩa đạo hàm',
            estimatedMinutes: 30,
            prerequisites: ['gt1-1.4'],
            sourcePages: [13, 14],
            isExamFocus: false,
            summaryMarkdownLaTeX:
              'Đạo hàm của $f(x)$ tại $x_0$ là giới hạn tỷ số gia lượng $\\lim_{\\Delta x \\to 0} \\frac{f(x_0 + \\Delta x) - f(x_0)}{\\Delta x}$. Về hình học, $f\'(x_0)$ là hệ số góc của tiếp tuyến đồ thị tại $(x_0, f(x_0))$.',
            keyFormulasLaTeX: [
              'f\'(x_0) = \\lim_{x \\to x_0} \\frac{f(x) - f(x_0)}{x - x_0}',
              'y - f(x_0) = f\'(x_0)(x - x_0)'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Viết phương trình tiếp tuyến của đồ thị $y = x^2$ tại điểm $x_0 = 2$.',
                stepsLaTeX: [
                  'Ta có $f(2) = 4$ và $f\'(x) = 2x \\implies f\'(2) = 4$.',
                  'Thay vào phương trình tiếp tuyến: $y - 4 = 4(x - 2)$.'
                ],
                finalAnswerLaTeX: '$y = 4x - 4$'
              }
            ],
            commonMistakesLaTeX: [
              'Nhầm rằng hàm liên tục tại $x_0$ thì chắc chắn khả vi tại $x_0$ (phản ví dụ: $f(x) = |x|$ tại $x = 0$).'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 13',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 13,
                scope: 'shared',
                excerpt: 'Hàm khả vi tại x0 thì liên tục tại x0, nhưng chiều ngược lại nói chung không đúng.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-2.1-1',
                type: 'mcq',
                promptLaTeX: 'Hệ số góc tiếp tuyến của $y = x^3$ tại $x_0 = 1$ là bao nhiêu?',
                optionsLaTeX: ['$1$', '$2$', '$3$', '$6$'],
                hintLaTeX: 'Tính $y\'(x)$ rồi thay $x = 1$.',
                correctAnswerLaTeX: '$3$',
                explanationLaTeX: '$y\' = 3x^2$, tại $x_0 = 1$ ta có $y\'(1) = 3$.'
              },
              {
                id: 'q-gt1-2.1-2',
                type: 'true_false',
                promptLaTeX: 'Hàm $f(x) = |x|$ khả vi tại $x = 0$.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'So sánh đạo hàm trái $f\'_-(0)$ và đạo hàm phải $f\'_+(0)$.',
                correctAnswerLaTeX: 'Sai',
                explanationLaTeX: 'Vì $f\'_-(0) = -1 \\ne 1 = f\'_+(0)$ nên hàm không khả vi tại $0$.'
              },
              {
                id: 'q-gt1-2.1-3',
                type: 'mcq',
                promptLaTeX: 'Nếu $f$ khả vi tại $x_0$, phát biểu nào sau đây luôn đúng?',
                optionsLaTeX: ['$f$ liên tục tại $x_0$', '$f\'(x_0) = 0$', '$f$ đơn điệu tại $x_0$', '$f(x_0) = 0$'],
                hintLaTeX: 'Nhớ mối quan hệ giữa tính khả vi và tính liên tục tại một điểm.',
                correctAnswerLaTeX: '$f$ liên tục tại $x_0$',
                explanationLaTeX: 'Mọi hàm khả vi tại $x_0$ đều liên tục tại $x_0$.'
              }
            ]
          },
          {
            id: 'gt1-2.2',
            code: '2.2',
            title: 'Các quy tắc tính đạo hàm',
            estimatedMinutes: 45,
            prerequisites: ['gt1-2.1'],
            sourcePages: [6, 15, 16],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Với một tổng, lấy đạo hàm từng số hạng. Với một tích, lần lượt lấy đạo hàm một thừa số và giữ nguyên thừa số còn lại rồi cộng hai kết quả. Với thương hai hàm số, trừ tích đạo hàm tử với mẫu cho tử nhân đạo hàm mẫu, rồi chia cho bình phương mẫu số.',
            keyFormulasLaTeX: [
              "(x^n)' = n x^{n-1}",
              "(uv)' = u'v + uv'",
              "\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}"
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính đạo hàm của hàm số $y = x^2 \\sin x$.',
                stepsLaTeX: [
                  'Đặt $u = x^2$ và $v = \\sin x$. Khi đó $u\' = 2x$ và $v\' = \\cos x$.',
                  'Áp dụng quy tắc tích $(uv)\' = u\'v + uv\'$, ta có $y\' = 2x \\sin x + x^2 \\cos x$.'
                ],
                finalAnswerLaTeX: '$y\' = 2x \\sin x + x^2 \\cos x$'
              }
            ],
            commonMistakesLaTeX: [
              'Nhầm quy tắc tích thành $(uv)\' = u\'v\'$.',
              'Quên dấu trừ khi lấy đạo hàm của $\\cos x$: $(\\cos x)\' = -\\sin x$.'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 6',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 6,
                scope: 'shared',
                excerpt: 'Quy tắc tính đạo hàm tổng, tích và thương của hai hàm số khả vi.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-2.2-1',
                type: 'mcq',
                promptLaTeX: 'Đạo hàm của hàm số $y = x^3 + 2x$ là gì?',
                optionsLaTeX: ['$3x^2 + 2$', '$x^2 + 2$', '$3x^2 + 2x$', '$3x^3 + 2$'],
                hintLaTeX: 'Áp dụng quy tắc tổng và công thức $(x^n)\' = n x^{n-1}$ cho từng số hạng.',
                correctAnswerLaTeX: '$3x^2 + 2$',
                explanationLaTeX: 'Ta có $(x^3)\' = 3x^2$ và $(2x)\' = 2$, suy ra $y\' = 3x^2 + 2$.'
              },
              {
                id: 'q-gt1-2.2-2',
                type: 'mcq',
                promptLaTeX: 'Với $y = x \\cos x$, biểu thức nào là $y\'$?',
                optionsLaTeX: ['$-\\sin x$', '$x \\sin x$', '$\\cos x - x \\sin x$', '$\\cos x + x \\sin x$'],
                hintLaTeX: 'Hãy tách biểu thức thành hai thừa số. Khi lấy đạo hàm của $\\cos x$, nhớ kiểm tra dấu.',
                correctAnswerLaTeX: '$\\cos x - x \\sin x$',
                explanationLaTeX: 'Đặt $u = x \\implies u\' = 1$, $v = \\cos x \\implies v\' = -\\sin x$. Suy ra $y\' = 1\\cdot\\cos x + x(-\\sin x) = \\cos x - x\\sin x$.'
              },
              {
                id: 'q-gt1-2.2-3',
                type: 'mcq',
                promptLaTeX: 'Tính đạo hàm của $y = \\frac{x}{x + 1}$ với $x \\ne -1$.',
                optionsLaTeX: ['$\\frac{1}{(x+1)^2}$', '$\\frac{-1}{(x+1)^2}$', '$\\frac{2x+1}{(x+1)^2}$', '$\\frac{1}{x+1}$'],
                hintLaTeX: 'Áp dụng quy tắc thương $\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}$ với $u = x$, $v = x + 1$.',
                correctAnswerLaTeX: '$\\frac{1}{(x+1)^2}$',
                explanationLaTeX: '$y\' = \\frac{1\\cdot(x+1) - x\\cdot 1}{(x+1)^2} = \\frac{1}{(x+1)^2}$.'
              }
            ]
          },
          {
            id: 'gt1-2.3',
            code: '2.3',
            title: 'Đạo hàm của hàm hợp',
            estimatedMinutes: 35,
            prerequisites: ['gt1-2.2'],
            sourcePages: [17, 18],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Nếu $y = f(u)$ và $u = g(x)$ đều khả vi thì đạo hàm của hàm hợp $y = f(g(x))$ bằng tích đạo hàm lớp ngoài nhân với đạo hàm lớp trong: quy tắc dây chuyền (Chain Rule).',
            keyFormulasLaTeX: [
              "[f(g(x))]' = f'(g(x)) \\cdot g'(x)",
              "\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}"
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính đạo hàm của $y = \\sin(3x^2 + 1)$.',
                stepsLaTeX: [
                  'Đặt $u = 3x^2 + 1 \\implies u\' = 6x$.',
                  'Đạo hàm lớp ngoài: $(\\sin u)\' = \\cos u \\cdot u\' = 6x \\cos(3x^2 + 1)$.'
                ],
                finalAnswerLaTeX: '$y\' = 6x \\cos(3x^2 + 1)$'
              }
            ],
            commonMistakesLaTeX: [
              'Quên nhân thêm thừa số $u\'(x)$ ở cuối khi tính đạo hàm hàm hợp.'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 17',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 17,
                scope: 'shared',
                excerpt: 'Quy tắc đạo hàm hàm hợp (Chain Rule) cho phép phân rã các biểu thức lồng nhau.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-2.3-1',
                type: 'mcq',
                promptLaTeX: 'Đạo hàm của $y = e^{2x}$ là gì?',
                optionsLaTeX: ['$e^{2x}$', '$2e^{2x}$', '$2x e^{2x-1}$', '$\\frac{1}{2}e^{2x}$'],
                hintLaTeX: 'Đặt $u = 2x$ và áp dụng $(e^u)\' = e^u \\cdot u\'$.',
                correctAnswerLaTeX: '$2e^{2x}$',
                explanationLaTeX: '$(e^{2x})\' = e^{2x} \\cdot (2x)\' = 2e^{2x}$.'
              },
              {
                id: 'q-gt1-2.3-2',
                type: 'mcq',
                promptLaTeX: 'Đạo hàm của $y = \\ln(x^2 + 1)$ là biểu thức nào?',
                optionsLaTeX: ['$\\frac{1}{x^2+1}$', '$\\frac{2x}{x^2+1}$', '$\\frac{x}{x^2+1}$', '$2x \\ln(x^2+1)$'],
                hintLaTeX: 'Áp dụng $(\\ln u)\' = \\frac{u\'}{u}$ với $u = x^2 + 1$.',
                correctAnswerLaTeX: '$\\frac{2x}{x^2+1}$',
                explanationLaTeX: 'Với $u = x^2 + 1 \\implies u\' = 2x$, do đó $y\' = \\frac{2x}{x^2 + 1}$.'
              },
              {
                id: 'q-gt1-2.3-3',
                type: 'mcq',
                promptLaTeX: 'Tính $y\'$ của $y = (2x - 1)^4$.',
                optionsLaTeX: ['$4(2x - 1)^3$', '$8(2x - 1)^3$', '$2(2x - 1)^3$', '$4(2x - 1)^4$'],
                hintLaTeX: 'Đừng quên nhân đạo hàm của biểu thức bên trong ngoặc $(2x - 1)$.',
                correctAnswerLaTeX: '$8(2x - 1)^3$',
                explanationLaTeX: '$y\' = 4(2x-1)^3 \\cdot (2x-1)\' = 8(2x-1)^3$.'
              }
            ]
          },
          {
            id: 'gt1-2.4',
            code: '2.4',
            title: 'Vi phân và tính gần đúng',
            estimatedMinutes: 40,
            prerequisites: ['gt1-2.3'],
            sourcePages: [19, 20, 21],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Vi phân cấp 1 của hàm số là $dy = f\'(x)\\,dx$. Với $\\Delta x$ đủ nhỏ, vi phân cho phép xấp xỉ tuyến tính giá trị hàm số quanh điểm $x_0$: $f(x_0 + \\Delta x) \\approx f(x_0) + f\'(x_0)\\Delta x$.',
            keyFormulasLaTeX: [
              'dy = f\'(x)\\,dx',
              'f(x_0 + \\Delta x) \\approx f(x_0) + f\'(x_0)\\Delta x'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Dùng vi phân tính gần đúng $\\sqrt{4{,}04}$.',
                stepsLaTeX: [
                  'Xét $f(x) = \\sqrt{x}$ với $x_0 = 4$ và $\\Delta x = 0{,}04$.',
                  'Ta có $f(4) = 2$ và $f\'(x) = \\frac{1}{2\\sqrt{x}} \\implies f\'(4) = \\frac{1}{4} = 0{,}25$.',
                  'Xấp xỉ: $\\sqrt{4{,}04} \\approx 2 + 0{,}25 \\times 0{,}04 = 2{,}01$.'
                ],
                finalAnswerLaTeX: '$\\sqrt{4{,}04} \\approx 2{,}01$'
              }
            ],
            commonMistakesLaTeX: [
              'Quên viết $dx$ khi yêu cầu tìm vi phân $dy$ (chỉ viết mỗi $f\'(x)$).'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 20',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 20,
                scope: 'shared',
                excerpt: 'Công thức xấp xỉ tuyến tính bằng vi phân cấp một giúp ước lượng nhanh giá trị hàm số lân cận x0.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-2.4-1',
                type: 'mcq',
                promptLaTeX: 'Vi phân $dy$ của hàm số $y = \\sin x$ là gì?',
                optionsLaTeX: ['$\\cos x$', '$\\cos x \\, dx$', '$-\\cos x \\, dx$', '$\\sin x \\, dx$'],
                hintLaTeX: 'Vi phân có dạng $dy = y\' \\, dx$.',
                correctAnswerLaTeX: '$\\cos x \\, dx$',
                explanationLaTeX: 'Do $(\\sin x)\' = \\cos x$, ta có $dy = \\cos x \\, dx$.'
              },
              {
                id: 'q-gt1-2.4-2',
                type: 'mcq',
                promptLaTeX: 'Dùng vi phân tính gần đúng $\\sqrt{9{,}06}$ quanh $x_0 = 9$.',
                optionsLaTeX: ['$3{,}01$', '$3{,}02$', '$3{,}03$', '$3{,}06$'],
                hintLaTeX: 'Đặt $f(x) = \\sqrt{x}$, $x_0 = 9$, $\\Delta x = 0{,}06$ và tính $f\'(9) = \\frac{1}{6}$.',
                correctAnswerLaTeX: '$3{,}01$',
                explanationLaTeX: '$\\sqrt{9{,}06} \\approx 3 + \\frac{1}{2\\cdot 3}(0{,}06) = 3 + 0{,}01 = 3{,}01$.'
              },
              {
                id: 'q-gt1-2.4-3',
                type: 'mcq',
                promptLaTeX: 'Vi phân cấp hai của hàm $y = x^3$ là biểu thức nào?',
                optionsLaTeX: ['$3x^2\\,dx^2$', '$6x\\,dx^2$', '$6x\\,dx$', '$6\\,dx^2$'],
                hintLaTeX: 'Với biến độc lập $x$, $d^2y = f\'\'(x)\\,dx^2$.',
                correctAnswerLaTeX: '$6x\\,dx^2$',
                explanationLaTeX: 'Ta có $y\' = 3x^2$, $y\'\' = 6x$, nên $d^2y = 6x\\,dx^2$.'
              }
            ]
          }
        ]
      },
      {
        id: 'gt1-ch3',
        code: '3',
        title: 'Chương 3. Nguyên hàm và tích phân',
        order: 3,
        topics: [
          {
            id: 'gt1-3.1',
            code: '3.1',
            title: 'Nguyên hàm và bảng nguyên hàm cơ bản',
            estimatedMinutes: 35,
            prerequisites: ['gt1-2.4'],
            sourcePages: [22, 23, 24],
            isExamFocus: false,
            summaryMarkdownLaTeX:
              'Hàm $F(x)$ là nguyên hàm của $f(x)$ trên khoảng $I$ nếu $F\'(x) = f(x)$. Họ tất cả nguyên hàm là tích phân bất định $\\int f(x)\\,dx = F(x) + C$.',
            keyFormulasLaTeX: [
              '\\int x^\\alpha \\, dx = \\frac{x^{\\alpha + 1}}{\\alpha + 1} + C \\; (\\alpha \\ne -1)',
              '\\int \\frac{dx}{x} = \\ln |x| + C, \\quad \\int \\frac{dx}{1 + x^2} = \\arctan x + C'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính nguyên hàm $I = \\int \\left(3x^2 - \\frac{2}{x} + e^x\\right) dx$.',
                stepsLaTeX: [
                  'Áp dụng tính tuyến tính, tách từng số hạng để lấy nguyên hàm.',
                  '$\\int 3x^2 dx = x^3$, $\\int \\frac{2}{x} dx = 2\\ln|x|$, $\\int e^x dx = e^x$.'
                ],
                finalAnswerLaTeX: '$I = x^3 - 2\\ln|x| + e^x + C$'
              }
            ],
            commonMistakesLaTeX: [
              'Quên hằng số tích phân $+C$ hoặc quên dấu giá trị tuyệt đối trong $\\ln|x|$.'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 23',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 23,
                scope: 'shared',
                excerpt: 'Bảng các nguyên hàm cơ bản là công cụ nền tảng cho mọi kỹ thuật tính tích phân.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-3.1-1',
                type: 'mcq',
                promptLaTeX: 'Nguyên hàm $\\int \\cos x \\, dx$ bằng gì?',
                optionsLaTeX: ['$\\sin x + C$', '$-\\sin x + C$', '$\\cos x + C$', '$-\\cos x + C$'],
                hintLaTeX: 'Hàm nào có đạo hàm bằng $\\cos x$?',
                correctAnswerLaTeX: '$\\sin x + C$',
                explanationLaTeX: 'Vì $(\\sin x)\' = \\cos x$, nên $\\int \\cos x \\, dx = \\sin x + C$.'
              },
              {
                id: 'q-gt1-3.1-2',
                type: 'mcq',
                promptLaTeX: 'Tính $\\int \\frac{dx}{1 + x^2}$.',
                optionsLaTeX: ['$\\ln(1+x^2) + C$', '$\\arctan x + C$', '$\\arcsin x + C$', '$\\frac{-2x}{(1+x^2)^2} + C$'],
                hintLaTeX: 'Nhớ đạo hàm của hàm lượng giác ngược $\\arctan x$.',
                correctAnswerLaTeX: '$\\arctan x + C$',
                explanationLaTeX: 'Theo bảng nguyên hàm cơ bản, $\\int \\frac{dx}{1 + x^2} = \\arctan x + C$.'
              },
              {
                id: 'q-gt1-3.1-3',
                type: 'mcq',
                promptLaTeX: 'Tính $\\int 4x^3 \\, dx$.',
                optionsLaTeX: ['$12x^2 + C$', '$x^4 + C$', '$4x^4 + C$', '$\\frac{x^4}{4} + C$'],
                hintLaTeX: 'Dùng công thức lũy thừa với $\\alpha = 3$.',
                correctAnswerLaTeX: '$x^4 + C$',
                explanationLaTeX: '$\\int 4x^3 \\, dx = 4 \\cdot \\frac{x^4}{4} + C = x^4 + C$.'
              }
            ]
          },
          {
            id: 'gt1-3.2',
            code: '3.2',
            title: 'Phương pháp đổi biến và tích phân từng phần',
            estimatedMinutes: 45,
            prerequisites: ['gt1-3.1'],
            sourcePages: [25, 26, 27],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Hai kỹ thuật mạnh nhất để tính nguyên hàm: **đổi biến số** ($u = \\varphi(x) \\implies du = \\varphi\'(x)dx$) và **tích phân từng phần** ($\\int u\\,dv = uv - \\int v\\,du$, ưu tiên chọn $u$ theo thứ tự *Nhất log, nhì đa, tam lượng, tứ mũ*).',
            keyFormulasLaTeX: [
              '\\int f(\\varphi(x))\\varphi\'(x)\\,dx = \\int f(u)\\,du',
              '\\int u\\,dv = uv - \\int v\\,du'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính $I = \\int x e^x \\, dx$.',
                stepsLaTeX: [
                  'Đặt $u = x \\implies du = dx$ và $dv = e^x dx \\implies v = e^x$.',
                  'Áp dụng từng phần: $I = x e^x - \\int e^x dx = x e^x - e^x + C$.'
                ],
                finalAnswerLaTeX: '$I = (x - 1)e^x + C$'
              }
            ],
            commonMistakesLaTeX: [
              'Chọn ngược $u$ và $dv$ khiến tích phân mới phức tạp hơn ban đầu.'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 26',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 26,
                scope: 'shared',
                excerpt: 'Công thức tích phân từng phần bắt nguồn trực tiếp từ quy tắc đạo hàm của tích hai hàm số.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-3.2-1',
                type: 'mcq',
                promptLaTeX: 'Khi tính $\\int x \\ln x \\, dx$ bằng từng phần, nên đặt $u$ bằng gì?',
                optionsLaTeX: ['$u = x$', '$u = \\ln x$', '$u = x \\ln x$', '$u = 1$'],
                hintLaTeX: 'Áp dụng quy tắc ưu tiên đặt $u$: Nhất log, nhì đa, tam lượng, tứ mũ.',
                correctAnswerLaTeX: '$u = \\ln x$',
                explanationLaTeX: 'Đặt $u = \\ln x \\implies du = \\frac{dx}{x}$, giúp khử hàm logarit ngay ở bước đầu.'
              },
              {
                id: 'q-gt1-3.2-2',
                type: 'mcq',
                promptLaTeX: 'Tính $\\int 2x \\cos(x^2) \\, dx$ bằng phương pháp đổi biến.',
                optionsLaTeX: ['$\\sin(x^2) + C$', '$-\\sin(x^2) + C$', '$2\\sin(x^2) + C$', '$\\cos(x^2) + C$'],
                hintLaTeX: 'Đặt $u = x^2$, chú ý rằng $du = 2x\\,dx$.',
                correctAnswerLaTeX: '$\\sin(x^2) + C$',
                explanationLaTeX: 'Đặt $u = x^2 \\implies du = 2x\\,dx$, tích phân thành $\\int \\cos u\\,du = \\sin u + C = \\sin(x^2) + C$.'
              },
              {
                id: 'q-gt1-3.2-3',
                type: 'mcq',
                promptLaTeX: 'Kết quả của $\\int x e^x \\, dx$ là gì?',
                optionsLaTeX: ['$(x+1)e^x + C$', '$(x-1)e^x + C$', '$x e^x + C$', '$\\frac{x^2}{2}e^x + C$'],
                hintLaTeX: 'Đặt $u = x$, $dv = e^x dx$ rồi áp dụng $\\int u\\,dv = uv - \\int v\\,du$.',
                correctAnswerLaTeX: '$(x-1)e^x + C$',
                explanationLaTeX: '$I = x e^x - \\int e^x dx = (x - 1)e^x + C$.'
              }
            ]
          },
          {
            id: 'gt1-3.3',
            code: '3.3',
            title: 'Tích phân xác định và công thức Newton–Leibniz',
            estimatedMinutes: 35,
            prerequisites: ['gt1-3.2'],
            sourcePages: [28, 29],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Nếu $f(x)$ liên tục trên $[a, b]$ và $F(x)$ là một nguyên hàm của $f(x)$ thì tích phân xác định được tính bằng công thức Newton–Leibniz. Khi đổi biến trong tích phân xác định, bắt buộc phải đổi cận tương ứng.',
            keyFormulasLaTeX: [
              '\\int_a^b f(x)\\,dx = F(b) - F(a)',
              '\\int_{-a}^{a} f(x)\\,dx = 0 \\; (\\text{nếu } f \\text{ lẻ})'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính $I = \\int_0^1 (3x^2 + 2x)\\,dx$.',
                stepsLaTeX: [
                  'Tìm một nguyên hàm: $F(x) = x^3 + x^2$.',
                  'Thay cận: $I = F(1) - F(0) = (1 + 1) - 0 = 2$.'
                ],
                finalAnswerLaTeX: '$I = 2$'
              }
            ],
            commonMistakesLaTeX: [
              'Đổi biến số trong tích phân xác định nhưng quên đổi cận tích phân.'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 28',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 28,
                scope: 'shared',
                excerpt: 'Công thức Newton–Leibniz kết nối trực tiếp tích phân xác định với nguyên hàm.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-3.3-1',
                type: 'mcq',
                promptLaTeX: 'Tính tích phân $\\int_0^\\pi \\sin x \\, dx$.',
                optionsLaTeX: ['$0$', '$1$', '$2$', '$-2$'],
                hintLaTeX: 'Nguyên hàm của $\\sin x$ là $-\\cos x$, sau đó thay cận từ $0$ đến $\\pi$.',
                correctAnswerLaTeX: '$2$',
                explanationLaTeX: '$\\left[-\\cos x\\right]_0^\\pi = (-\\cos\\pi) - (-\\cos 0) = 1 - (-1) = 2$.'
              },
              {
                id: 'q-gt1-3.3-2',
                type: 'mcq',
                promptLaTeX: 'Tính $\\int_{-2}^{2} x^3 \\cos x \\, dx$.',
                optionsLaTeX: ['$0$', '$4$', '$8$', '$16$'],
                hintLaTeX: 'Kiểm tra tính chẵn lẻ của hàm dưới dấu tích phân trên miền đối xứng $[-2, 2]$.',
                correctAnswerLaTeX: '$0$',
                explanationLaTeX: 'Hàm $f(x) = x^3 \\cos x$ là hàm lẻ và liên tục trên $[-2, 2]$, nên tích phân bằng $0$.'
              },
              {
                id: 'q-gt1-3.3-3',
                type: 'mcq',
                promptLaTeX: 'Tính $\\int_1^e \\frac{1}{x} \\, dx$.',
                optionsLaTeX: ['$0$', '$1$', '$e$', '$e - 1$'],
                hintLaTeX: 'Dùng nguyên hàm $\\ln x$ và nhớ $\\ln e = 1$, $\\ln 1 = 0$.',
                correctAnswerLaTeX: '$1$',
                explanationLaTeX: '$\\left[\\ln x\\right]_1^e = \\ln e - \\ln 1 = 1 - 0 = 1$.'
              }
            ]
          },
          {
            id: 'gt1-3.4',
            code: '3.4',
            title: 'Ứng dụng tích phân và tích phân suy rộng',
            estimatedMinutes: 40,
            prerequisites: ['gt1-3.3'],
            sourcePages: [30, 31, 32],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Tích phân xác định dùng để tính diện tích hình phẳng, thể tích vật thể tròn xoay và độ dài cung. Tích phân suy rộng loại 1 (cận vô hạn) hội tụ khi giới hạn tồn tại hữu hạn; chuẩn so sánh quan trọng nhất là $\\int_1^{+\\infty} \\frac{dx}{x^\\alpha}$ hội tụ khi và chỉ khi $\\alpha > 1$.',
            keyFormulasLaTeX: [
              '\\int_a^{+\\infty} f(x)\\,dx = \\lim_{b \\to +\\infty} \\int_a^b f(x)\\,dx',
              '\\int_1^{+\\infty} \\frac{dx}{x^\\alpha} \\text{ hội tụ} \\iff \\alpha > 1'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Xét sự hội tụ và tính $I = \\int_1^{+\\infty} \\frac{dx}{x^2}$.',
                stepsLaTeX: [
                  'Viết dưới dạng giới hạn: $I = \\lim_{b \\to +\\infty} \\int_1^b x^{-2}\\,dx = \\lim_{b \\to +\\infty} \\left[-\\frac{1}{x}\\right]_1^b$.',
                  'Tính giới hạn: $\\lim_{b \\to +\\infty} \\left(1 - \\frac{1}{b}\\right) = 1$.'
                ],
                finalAnswerLaTeX: 'Hội tụ và $I = 1$'
              }
            ],
            commonMistakesLaTeX: [
              'Nhầm điều kiện hội tụ giữa cận vô hạn ($\\alpha > 1$) và cận kỳ dị tại $0$ ($\\alpha < 1$).'
            ],
            citations: [
              {
                sourceLabel: 'Giải tích 1 · Tài liệu mẫu, trang 31',
                fileName: 'giai-tich-1.pdf',
                pageNumber: 31,
                scope: 'shared',
                excerpt: 'Tiêu chuẩn so sánh với tích phân Riemann chuẩn 1/x^alpha là công cụ nhanh nhất khi khảo sát hội tụ.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt1-3.4-1',
                type: 'mcq',
                promptLaTeX: 'Tích phân suy rộng $\\int_1^{+\\infty} \\frac{dx}{x^\\alpha}$ hội tụ khi và chỉ khi:',
                optionsLaTeX: ['$\\alpha > 1$', '$\\alpha \\ge 1$', '$\\alpha < 1$', '$\\alpha > 0$'],
                hintLaTeX: 'Kiểm tra trường hợp ranh giới $\\alpha = 1$: $\\int_1^{+\\infty} \\frac{dx}{x} = \\ln x \\big|_1^{+\\infty}$.',
                correctAnswerLaTeX: '$\\alpha > 1$',
                explanationLaTeX: 'Tích phân $\\int_1^{+\\infty} \\frac{dx}{x^\\alpha}$ hội tụ khi $\\alpha > 1$ và phân kỳ khi $\\alpha \\le 1$.'
              },
              {
                id: 'q-gt1-3.4-2',
                type: 'mcq',
                promptLaTeX: 'Tính $\\int_0^{+\\infty} e^{-x} \\, dx$.',
                optionsLaTeX: ['$0$', '$1$', '$e$', 'Phân kỳ'],
                hintLaTeX: 'Nguyên hàm của $e^{-x}$ là $-e^{-x}$, sau đó cho cận trên tiến ra $+\\infty$.',
                correctAnswerLaTeX: '$1$',
                explanationLaTeX: '$\\lim_{b \\to +\\infty} \\left[-e^{-x}\\right]_0^b = \\lim_{b \\to +\\infty} (1 - e^{-b}) = 1$.'
              },
              {
                id: 'q-gt1-3.4-3',
                type: 'mcq',
                promptLaTeX: 'Diện tích hình phẳng giới hạn bởi $y = x^2$, trục $Ox$, $x = 0$ và $x = 3$ là:',
                optionsLaTeX: ['$3$', '$6$', '$9$', '$27$'],
                hintLaTeX: 'Tính $\\int_0^3 x^2\\,dx$.',
                correctAnswerLaTeX: '$9$',
                explanationLaTeX: '$S = \\int_0^3 x^2\\,dx = \\left[\\frac{x^3}{3}\\right]_0^3 = 9$.'
              }
            ]
          }
        ]
      }
    ]
  },

  // =========================================================================
  // ĐẠI SỐ (DS) — 3 chapters, 9 topics
  // =========================================================================
  {
    id: '11111111-1111-4111-8111-111111111102',
    code: 'DS',
    title: 'Đại số',
    symbol: 'Σ',
    accentColor: '#7C3AED',
    subject: 'Toán đại cương',
    description: 'Ma trận, định thức, hệ phương trình tuyến tính, không gian vector, ánh xạ tuyến tính và chéo hóa ma trận.',
    pdfUrl: 'https://storage.miulearn.local/shared-pdfs/dai-so.pdf',
    storagePath: 'shared-pdfs/dai-so.pdf',
    chapters: [
      {
        id: 'ds-ch1',
        code: '1',
        title: 'Chương 1. Ma trận và định thức',
        order: 1,
        topics: [
          {
            id: 'ds-1.1',
            code: '1.1',
            title: 'Các phép toán ma trận và ma trận chuyển vị',
            estimatedMinutes: 35,
            prerequisites: [],
            sourcePages: [1, 2, 3],
            isExamFocus: false,
            summaryMarkdownLaTeX:
              'Ma trận cấp $m \\times n$ là bảng số gồm $m$ hàng và $n$ cột. Phép nhân ma trận $AB$ chỉ xác định khi số cột của $A$ bằng số hàng của $B$, và nói chung **không giao hoán** ($AB \\ne BA$).',
            keyFormulasLaTeX: [
              '(AB)^T = B^T A^T',
              '(AB)_{ij} = \\sum_{k=1}^p a_{ik} b_{kj}'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Cho $A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ và $B = \\begin{pmatrix} 2 & 0 \\\\ 1 & 3 \\end{pmatrix}$. Tính $AB$.',
                stepsLaTeX: [
                  'Hàng 1 nhân cột 1 và cột 2: $1\\cdot 2 + 2\\cdot 1 = 4$; $1\\cdot 0 + 2\\cdot 3 = 6$.',
                  'Hàng 2 nhân cột 1 và cột 2: $0\\cdot 2 + 1\\cdot 1 = 1$; $0\\cdot 0 + 1\\cdot 3 = 3$.'
                ],
                finalAnswerLaTeX: '$AB = \\begin{pmatrix} 4 & 6 \\\\ 1 & 3 \\end{pmatrix}$'
              }
            ],
            commonMistakesLaTeX: ['Nhầm $(AB)^T = A^T B^T$ (thứ tự đúng phải đảo ngược: $B^T A^T$).'],
            citations: [
              {
                sourceLabel: 'Đại số · Tài liệu mẫu, trang 2',
                fileName: 'dai-so.pdf',
                pageNumber: 2,
                scope: 'shared',
                excerpt: 'Phép nhân ma trận có tính kết hợp và phân phối nhưng không có tính giao hoán.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-ds-1.1-1',
                type: 'mcq',
                promptLaTeX: 'Nếu $A$ cấp $2 \\times 3$ và $B$ cấp $3 \\times 4$ thì $AB$ có cấp là:',
                optionsLaTeX: ['$2 \\times 4$', '$3 \\times 3$', '$4 \\times 2$', 'Không nhân được'],
                hintLaTeX: 'Giữ số hàng của ma trận trái và số cột của ma trận phải.',
                correctAnswerLaTeX: '$2 \\times 4$',
                explanationLaTeX: 'Tích của ma trận $m \\times p$ và $p \\times n$ có cấp $m \\times n = 2 \\times 4$.'
              },
              {
                id: 'q-ds-1.1-2',
                type: 'mcq',
                promptLaTeX: 'Khẳng định nào đúng về chuyển vị của tích hai ma trận?',
                optionsLaTeX: ['$(AB)^T = A^T B^T$', '$(AB)^T = B^T A^T$', '$(AB)^T = AB$', '$(AB)^T = (BA)^T$'],
                hintLaTeX: 'Khi lấy chuyển vị của tích, thứ tự các ma trận thay đổi như thế nào?',
                correctAnswerLaTeX: '$(AB)^T = B^T A^T$',
                explanationLaTeX: 'Tính chất cơ bản của chuyển vị: $(AB)^T = B^T A^T$.'
              },
              {
                id: 'q-ds-1.1-3',
                type: 'true_false',
                promptLaTeX: 'Với mọi ma trận vuông $A, B$ cùng cấp, luôn có $AB = BA$.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'Phép nhân ma trận có tính giao hoán hay không?',
                correctAnswerLaTeX: 'Sai',
                explanationLaTeX: 'Phép nhân ma trận nói chung không giao hoán.'
              }
            ]
          },
          {
            id: 'ds-1.2',
            code: '1.2',
            title: 'Định thức và các tính chất biến đổi sơ cấp',
            estimatedMinutes: 40,
            prerequisites: ['ds-1.1'],
            sourcePages: [4, 5, 6],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Định thức $\\det(A)$ là một số gắn với ma trận vuông $A$. Dùng các phép biến đổi sơ cấp hàng để đưa về dạng tam giác giúp tính định thức cấp cao nhanh chóng mà không cần khai triển dài.',
            keyFormulasLaTeX: [
              '\\det(AB) = \\det(A)\\det(B), \\quad \\det(A^T) = \\det(A)',
              '\\det(kA) = k^n \\det(A) \\; (A \\text{ cấp } n)'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính định thức của $A = \\begin{pmatrix} 2 & 3 \\\\ 1 & 4 \\end{pmatrix}$.',
                stepsLaTeX: [
                  'Áp dụng công thức định thức cấp 2: $\\det(A) = ad - bc$.',
                  'Thay số: $2\\cdot 4 - 3\\cdot 1 = 8 - 3 = 5$.'
                ],
                finalAnswerLaTeX: '$\\det(A) = 5$'
              }
            ],
            commonMistakesLaTeX: ['Nhầm $\\det(kA) = k\\det(A)$ thay vì $k^n\\det(A)$.'],
            citations: [
              {
                sourceLabel: 'Đại số · Tài liệu mẫu, trang 5',
                fileName: 'dai-so.pdf',
                pageNumber: 5,
                scope: 'shared',
                excerpt: 'Cộng bội một hàng vào hàng khác không làm thay đổi giá trị định thức.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-ds-1.2-1',
                type: 'mcq',
                promptLaTeX: 'Cho ma trận $A$ vuông cấp $3$ có $\\det(A) = 2$. Tính $\\det(2A)$.',
                optionsLaTeX: ['$4$', '$8$', '$16$', '$6$'],
                hintLaTeX: 'Dùng công thức $\\det(kA) = k^n \\det(A)$ với $n = 3$.',
                correctAnswerLaTeX: '$16$',
                explanationLaTeX: '$\\det(2A) = 2^3 \\det(A) = 8 \\cdot 2 = 16$.'
              },
              {
                id: 'q-ds-1.2-2',
                type: 'mcq',
                promptLaTeX: 'Khi hoán vị hai hàng bất kỳ của ma trận vuông, định thức thay đổi thế nào?',
                optionsLaTeX: ['Không đổi', 'Đổi dấu', 'Bằng 0', 'Tăng gấp đôi'],
                hintLaTeX: 'Nhớ 3 phép biến đổi sơ cấp và ảnh hưởng lên $\\det(A)$.',
                correctAnswerLaTeX: 'Đổi dấu',
                explanationLaTeX: 'Hoán vị hai hàng làm định thức đổi dấu.'
              },
              {
                id: 'q-ds-1.2-3',
                type: 'mcq',
                promptLaTeX: 'Định thức của ma trận tam giác trên bằng gì?',
                optionsLaTeX: ['Tổng đường chéo chính', 'Tích các phần tử trên đường chéo chính', 'Luôn bằng 1', 'Luôn bằng 0'],
                hintLaTeX: 'Khai triển định thức theo cột đầu tiên lặp lại.',
                correctAnswerLaTeX: 'Tích các phần tử trên đường chéo chính',
                explanationLaTeX: 'Định thức ma trận tam giác bằng tích các phần tử trên đường chéo chính.'
              }
            ]
          },
          {
            id: 'ds-1.3',
            code: '1.3',
            title: 'Ma trận nghịch đảo và hạng của ma trận',
            estimatedMinutes: 45,
            prerequisites: ['ds-1.2'],
            sourcePages: [7, 8, 9],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Ma trận vuông $A$ khả nghịch khi và chỉ khi $\\det(A) \\ne 0$. Hạng $r(A)$ là số hàng khác $0$ sau khi khử Gauss về dạng bậc thang.',
            keyFormulasLaTeX: [
              'A^{-1} = \\frac{1}{\\det(A)} A^*, \\quad (AB)^{-1} = B^{-1}A^{-1}',
              '[A \\mid I] \\xrightarrow{\\text{Gauss-Jordan}} [I \\mid A^{-1}]'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tìm ma trận nghịch đảo của $A = \\begin{pmatrix} 3 & 1 \\\\ 5 & 2 \\end{pmatrix}$.',
                stepsLaTeX: [
                  'Tính $\\det(A) = 3\\cdot 2 - 1\\cdot 5 = 1 \\ne 0$.',
                  'Dùng công thức cấp 2: $A^{-1} = \\frac{1}{1}\\begin{pmatrix} 2 & -1 \\\\ -5 & 3 \\end{pmatrix}$.'
                ],
                finalAnswerLaTeX: '$A^{-1} = \\begin{pmatrix} 2 & -1 \\\\ -5 & 3 \\end{pmatrix}$'
              }
            ],
            commonMistakesLaTeX: ['Quên đổi dấu hai phần tử đường chéo phụ khi tính nghịch đảo ma trận cấp 2.'],
            citations: [
              {
                sourceLabel: 'Đại số · Tài liệu mẫu, trang 8',
                fileName: 'dai-so.pdf',
                pageNumber: 8,
                scope: 'shared',
                excerpt: 'Biến đổi sơ cấp theo hàng bảo toàn hạng của ma trận.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-ds-1.3-1',
                type: 'mcq',
                promptLaTeX: 'Điều kiện cần và đủ để ma trận vuông $A$ khả nghịch là:',
                optionsLaTeX: ['$\\det(A) = 0$', '$\\det(A) \\ne 0$', '$\\det(A) = 1$', '$A = A^T$'],
                hintLaTeX: 'Nhìn vào mẫu số trong công thức $A^{-1} = \\frac{1}{\\det(A)}A^*$.',
                correctAnswerLaTeX: '$\\det(A) \\ne 0$',
                explanationLaTeX: 'Ma trận vuông khả nghịch khi và chỉ khi định thức khác $0$.'
              },
              {
                id: 'q-ds-1.3-2',
                type: 'mcq',
                promptLaTeX: 'Nếu $\\det(A) = 4$, thì $\\det(A^{-1})$ bằng bao nhiêu?',
                optionsLaTeX: ['$4$', '$-4$', '$\\frac{1}{4}$', '$0$'],
                hintLaTeX: 'Lấy định thức hai vế của $A A^{-1} = I$.',
                correctAnswerLaTeX: '$\\frac{1}{4}$',
                explanationLaTeX: '$\\det(A)\\det(A^{-1}) = 1 \\implies \\det(A^{-1}) = \\frac{1}{4}$.'
              },
              {
                id: 'q-ds-1.3-3',
                type: 'mcq',
                promptLaTeX: 'Hạng của ma trận đơn vị $I_4$ là bao nhiêu?',
                optionsLaTeX: ['$1$', '$2$', '$4$', '$16$'],
                hintLaTeX: 'Đếm số hàng khác không của ma trận bậc thang $I_4$.',
                correctAnswerLaTeX: '$4$',
                explanationLaTeX: '$I_4$ đã ở dạng bậc thang với 4 hàng khác 0 nên $r(I_4) = 4$.'
              }
            ]
          }
        ]
      },
      {
        id: 'ds-ch2',
        code: '2',
        title: 'Chương 2. Hệ phương trình tuyến tính',
        order: 2,
        topics: [
          {
            id: 'ds-2.1',
            code: '2.1',
            title: 'Định lý Kronecker–Capelli và phương pháp Gauss',
            estimatedMinutes: 40,
            prerequisites: ['ds-1.3'],
            sourcePages: [10, 11, 12],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Hệ $AX = B$ ($n$ ẩn) có nghiệm khi và chỉ khi $r(A) = r(\\bar{A})$. Nếu $r = n$ hệ có nghiệm duy nhất; nếu $r < n$ hệ có vô số nghiệm phụ thuộc $n - r$ ẩn tự do.',
            keyFormulasLaTeX: [
              '\\text{Có nghiệm} \\iff r(A) = r(\\bar{A})',
              '\\text{Số ẩn tự do} = n - r(A)'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Biện luận số nghiệm của hệ có $n = 4$ ẩn với $r(A) = r(\\bar{A}) = 3$.',
                stepsLaTeX: [
                  'Vì $r(A) = r(\\bar{A})$ nên hệ có nghiệm.',
                  'Vì $r = 3 < 4 = n$ nên hệ có vô số nghiệm phụ thuộc $4 - 3 = 1$ tham số tự do.'
                ],
                finalAnswerLaTeX: 'Vô số nghiệm (1 tham số tự do)'
              }
            ],
            commonMistakesLaTeX: ['Biến đổi nhầm dấu khi khử Gauss ma trận mở rộng $\\bar{A} = [A \\mid B]$.'],
            citations: [
              {
                sourceLabel: 'Đại số · Tài liệu mẫu, trang 11',
                fileName: 'dai-so.pdf',
                pageNumber: 11,
                scope: 'shared',
                excerpt: 'Định lý Kronecker–Capelli cho tiêu chuẩn đầy đủ về tính tương thích của hệ phương trình tuyến tính.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-ds-2.1-1',
                type: 'mcq',
                promptLaTeX: 'Hệ phương trình tuyến tính $AX = B$ vô nghiệm khi nào?',
                optionsLaTeX: ['$r(A) < r(\\bar{A})$', '$r(A) = r(\\bar{A}) < n$', '$r(A) = r(\\bar{A}) = n$', '$\\det(A) \\ne 0$'],
                hintLaTeX: 'So sánh hạng ma trận hệ số $A$ và ma trận mở rộng $\\bar{A}$.',
                correctAnswerLaTeX: '$r(A) < r(\\bar{A})$',
                explanationLaTeX: 'Theo định lý Kronecker–Capelli, hệ vô nghiệm khi và chỉ khi $r(A) < r(\\bar{A})$.'
              },
              {
                id: 'q-ds-2.1-2',
                type: 'mcq',
                promptLaTeX: 'Hệ thuần nhất $AX = 0$ luôn có ít nhất bao nhiêu nghiệm?',
                optionsLaTeX: ['$0$', '$1$ (nghiệm tầm thường $X = 0$)', '$n$', 'Vô số'],
                hintLaTeX: 'Thử thay $X = 0$ vào $AX = 0$.',
                correctAnswerLaTeX: '$1$ (nghiệm tầm thường $X = 0$)',
                explanationLaTeX: 'Hệ thuần nhất luôn có $r(A) = r(\\bar{A})$ và luôn nhận $X = 0$ làm nghiệm.'
              },
              {
                id: 'q-ds-2.1-3',
                type: 'mcq',
                promptLaTeX: 'Hệ $5$ ẩn có $r(A) = r(\\bar{A}) = 3$ sẽ có bao nhiêu ẩn tự do?',
                optionsLaTeX: ['$1$', '$2$', '$3$', '$5$'],
                hintLaTeX: 'Số ẩn tự do bằng $n - r(A)$.',
                correctAnswerLaTeX: '$2$',
                explanationLaTeX: 'Số ẩn tự do là $5 - 3 = 2$.'
              }
            ]
          },
          {
            id: 'ds-2.2',
            code: '2.2',
            title: 'Hệ Cramer và cấu trúc nghiệm hệ thuần nhất',
            estimatedMinutes: 35,
            prerequisites: ['ds-2.1'],
            sourcePages: [13, 14],
            isExamFocus: false,
            summaryMarkdownLaTeX:
              'Hệ vuông $n$ phương trình $n$ ẩn với $\\det(A) \\ne 0$ gọi là hệ Cramer và có nghiệm duy nhất $x_j = \\frac{D_j}{D}$. Nghiệm tổng quát của hệ không thuần nhất bằng tổng một nghiệm riêng và nghiệm tổng quát hệ thuần nhất tương ứng.',
            keyFormulasLaTeX: [
              'x_j = \\frac{\\det(A_j)}{\\det(A)}',
              'X_{\\text{TQ}} = X_0 + X_{\\text{TN}}'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Với $A$ vuông cấp $n$, điều kiện để hệ thuần nhất $AX = 0$ có nghiệm không tầm thường là gì?',
                stepsLaTeX: [
                  'Hệ có nghiệm không tầm thường khi và chỉ khi có vô số nghiệm, tức $r(A) < n$.',
                  'Với ma trận vuông, $r(A) < n \\iff \\det(A) = 0$.'
                ],
                finalAnswerLaTeX: '$\\det(A) = 0$'
              }
            ],
            commonMistakesLaTeX: ['Áp dụng công thức Cramer khi $\\det(A) = 0$.'],
            citations: [
              {
                sourceLabel: 'Đại số · Tài liệu mẫu, trang 13',
                fileName: 'dai-so.pdf',
                pageNumber: 13,
                scope: 'shared',
                excerpt: 'Hệ thuần nhất vuông có nghiệm khác không khi và chỉ khi định thức ma trận hệ số bằng không.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-ds-2.2-1',
                type: 'mcq',
                promptLaTeX: 'Hệ thuần nhất $n$ phương trình $n$ ẩn có nghiệm không tầm thường khi và chỉ khi:',
                optionsLaTeX: ['$\\det(A) = 0$', '$\\det(A) \\ne 0$', '$\\det(A) > 0$', '$r(A) = n$'],
                hintLaTeX: 'Nếu $\\det(A) \\ne 0$ thì hệ chỉ có nghiệm duy nhất $X = 0$.',
                correctAnswerLaTeX: '$\\det(A) = 0$',
                explanationLaTeX: 'Cần $r(A) < n$, tương đương $\\det(A) = 0$.'
              },
              {
                id: 'q-ds-2.2-2',
                type: 'mcq',
                promptLaTeX: 'Trong hệ Cramer, ma trận $A_2$ được tạo bằng cách nào?',
                optionsLaTeX: ['Thay cột 2 của $A$ bởi cột vế phải $B$', 'Thay hàng 2 của $A$ bởi $B$', 'Xóa cột 2 của $A$', 'Nhân cột 2 với 2'],
                hintLaTeX: 'Quy tắc Cramer thay cột thứ $j$ của ma trận hệ số.',
                correctAnswerLaTeX: 'Thay cột 2 của $A$ bởi cột vế phải $B$',
                explanationLaTeX: 'Ma trận $A_j$ thu được bằng cách thay cột $j$ của $A$ bởi vector cột $B$.'
              },
              {
                id: 'q-ds-2.2-3',
                type: 'true_false',
                promptLaTeX: 'Tập nghiệm của hệ thuần nhất $AX = 0$ tạo thành một không gian vector con của $\\mathbb{R}^n$.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'Kiểm tra đóng dưới phép cộng và nhân vô hướng: $A(u + kv) = Au + kAv = 0$.',
                correctAnswerLaTeX: 'Đúng',
                explanationLaTeX: 'Tập nghiệm hệ thuần nhất luôn chứa $0$ và đóng với tổ hợp tuyến tính.'
              }
            ]
          },
          {
            id: 'ds-2.3',
            code: '2.3',
            title: 'Không gian nghiệm cơ bản',
            estimatedMinutes: 35,
            prerequisites: ['ds-2.2'],
            sourcePages: [15, 16],
            isExamFocus: false,
            summaryMarkdownLaTeX:
              'Chiều của không gian nghiệm hệ thuần nhất $AX = 0$ bằng $n - r(A)$. Hệ nghiệm cơ bản gồm $n - r(A)$ nghiệm độc lập tuyến tính sinh ra toàn bộ không gian nghiệm.',
            keyFormulasLaTeX: ['\\dim(\\ker A) = n - r(A)'],
            workedExamples: [
              {
                problemLaTeX: 'Cho hệ thuần nhất $x_1 + 2x_2 - x_3 = 0$. Tìm hệ nghiệm cơ bản.',
                stepsLaTeX: [
                  'Có $r(A) = 1$, $n = 3 \\implies$ 2 ẩn tự do $x_2, x_3$, và $x_1 = -2x_2 + x_3$.',
                  'Cho $(x_2, x_3) = (1, 0)$ được $v_1 = (-2, 1, 0)$; cho $(0, 1)$ được $v_2 = (1, 0, 1)$.'
                ],
                finalAnswerLaTeX: '$\\{(-2, 1, 0), (1, 0, 1)\\}$'
              }
            ],
            commonMistakesLaTeX: ['Chọn các bộ giá trị ẩn tự do phụ thuộc tuyến tính nhau.'],
            citations: [
              {
                sourceLabel: 'Đại số · Tài liệu mẫu, trang 15',
                fileName: 'dai-so.pdf',
                pageNumber: 15,
                scope: 'shared',
                excerpt: 'Số vector trong hệ nghiệm cơ bản luôn đúng bằng số ẩn tự do n - r(A).'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-ds-2.3-1',
                type: 'mcq',
                promptLaTeX: 'Ma trận $A$ cấp $3 \\times 5$ có hạng $r(A) = 2$. Chiều của không gian nghiệm $AX = 0$ là:',
                optionsLaTeX: ['$1$', '$2$', '$3$', '$5$'],
                hintLaTeX: 'Áp dụng $\\dim(\\ker A) = n - r(A)$ với $n$ là số cột.',
                correctAnswerLaTeX: '$3$',
                explanationLaTeX: 'Số ẩn $n = 5$, nên $\\dim(\\ker A) = 5 - 2 = 3$.'
              },
              {
                id: 'q-ds-2.3-2',
                type: 'mcq',
                promptLaTeX: 'Nếu $r(A) = n$, chiều của không gian nghiệm hệ thuần nhất $AX = 0$ bằng:',
                optionsLaTeX: ['$0$', '$1$', '$n$', 'Không xác định'],
                hintLaTeX: 'Không gian chỉ gồm vector $0$ có số chiều bằng mấy?',
                correctAnswerLaTeX: '$0$',
                explanationLaTeX: '$\\dim(\\ker A) = n - n = 0$.'
              },
              {
                id: 'q-ds-2.3-3',
                type: 'true_false',
                promptLaTeX: 'Mọi nghiệm của $AX = 0$ đều biểu diễn tuyến tính duy nhất qua một hệ nghiệm cơ bản.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'Hệ nghiệm cơ bản chính là một cơ sở của không gian nghiệm.',
                correctAnswerLaTeX: 'Đúng',
                explanationLaTeX: 'Vì hệ nghiệm cơ bản là cơ sở của $\\ker A$.'
              }
            ]
          }
        ]
      },
      {
        id: 'ds-ch3',
        code: '3',
        title: 'Chương 3. Không gian vector và Chéo hóa',
        order: 3,
        topics: [
          {
            id: 'ds-3.1',
            code: '3.1',
            title: 'Độc lập tuyến tính, cơ sở và số chiều',
            estimatedMinutes: 45,
            prerequisites: ['ds-2.3'],
            sourcePages: [17, 18, 19],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Hệ vector $\\{v_1, \\dots, v_k\\}$ độc lập tuyến tính khi $\\sum c_i v_i = 0 \\implies c_i = 0$. Cơ sở là hệ sinh độc lập tuyến tính; số vector trong cơ sở là số chiều $\\dim(V)$.',
            keyFormulasLaTeX: [
              '\\text{Trong } \\mathbb{R}^n: \\; \\{v_1, \\dots, v_n\\} \\text{ là cơ sở} \\iff \\det[v_1 \\dots v_n] \\ne 0'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Kiểm tra hệ $v_1 = (1, 2), v_2 = (3, 5)$ có phải cơ sở của $\\mathbb{R}^2$ không.',
                stepsLaTeX: [
                  'Lập ma trận tọa độ và tính định thức: $\\det \\begin{pmatrix} 1 & 3 \\\\ 2 & 5 \\end{pmatrix} = 5 - 6 = -1 \\ne 0$.',
                  'Vì hệ có 2 vector độc lập tuyến tính trong $\\mathbb{R}^2$ nên đây là một cơ sở.'
                ],
                finalAnswerLaTeX: 'Là một cơ sở của $\\mathbb{R}^2$'
              }
            ],
            commonMistakesLaTeX: ['Kết luận hệ $k < n$ vector độc lập tuyến tính là cơ sở của $\\mathbb{R}^n$.'],
            citations: [
              {
                sourceLabel: 'Đại số · Tài liệu mẫu, trang 18',
                fileName: 'dai-so.pdf',
                pageNumber: 18,
                scope: 'shared',
                excerpt: 'Một hệ gồm đúng n vector trong không gian n chiều là cơ sở khi và chỉ khi nó độc lập tuyến tính.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-ds-3.1-1',
                type: 'mcq',
                promptLaTeX: 'Trong $\\mathbb{R}^3$, một hệ gồm $4$ vector bất kỳ luôn:',
                optionsLaTeX: ['Độc lập tuyến tính', 'Phụ thuộc tuyến tính', 'Là một cơ sở', 'Tạo ma trận khả nghịch'],
                hintLaTeX: 'Số vector tối đa có thể độc lập tuyến tính trong $\\mathbb{R}^3$ là bao nhiêu?',
                correctAnswerLaTeX: 'Phụ thuộc tuyến tính',
                explanationLaTeX: 'Mọi hệ nhiều hơn $n$ vector trong không gian $n$ chiều đều phụ thuộc tuyến tính.'
              },
              {
                id: 'q-ds-3.1-2',
                type: 'mcq',
                promptLaTeX: 'Số chiều của không gian đa thức bậc không quá $3$, ký hiệu $P_3[x]$, là:',
                optionsLaTeX: ['$3$', '$4$', '$2$', 'Vô hạn'],
                hintLaTeX: 'Cơ sở chính tắc gồm $\\{1, x, x^2, x^3\\}$.',
                correctAnswerLaTeX: '$4$',
                explanationLaTeX: 'Đa thức bậc $\\le 3$ có 4 hệ số tự do, cơ sở chính tắc có 4 phần tử.'
              },
              {
                id: 'q-ds-3.1-3',
                type: 'mcq',
                promptLaTeX: 'Hệ $v_1 = (1, 2), v_2 = (2, 4)$ trong $\\mathbb{R}^2$ là:',
                optionsLaTeX: ['Độc lập tuyến tính', 'Phụ thuộc tuyến tính', 'Một cơ sở của $\\mathbb{R}^2$', 'Trực giao'],
                hintLaTeX: 'Kiểm tra tỷ lệ giữa hai vector $v_2$ và $v_1$.',
                correctAnswerLaTeX: 'Phụ thuộc tuyến tính',
                explanationLaTeX: 'Vì $v_2 = 2v_1$, hai vector phụ thuộc tuyến tính.'
              }
            ]
          },
          {
            id: 'ds-3.2',
            code: '3.2',
            title: 'Ánh xạ tuyến tính, nhân và ảnh',
            estimatedMinutes: 40,
            prerequisites: ['ds-3.1'],
            sourcePages: [20, 21, 22],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Ánh xạ $f: V \\to W$ tuyến tính nếu $f(\\alpha u + \\beta v) = \\alpha f(u) + \\beta f(v)$. Định lý chiều kết nối hạt nhân $\\ker(f)$ và ảnh $\\operatorname{Im}(f)$: $\\dim(\\ker f) + \\dim(\\operatorname{Im} f) = \\dim(V)$.',
            keyFormulasLaTeX: ['\\dim(\\ker f) + \\dim(\\operatorname{Im} f) = \\dim(V)'],
            workedExamples: [
              {
                problemLaTeX: 'Cho $f: \\mathbb{R}^4 \\to \\mathbb{R}^3$ tuyến tính có $\\dim(\\operatorname{Im} f) = 3$. Tính $\\dim(\\ker f)$.',
                stepsLaTeX: [
                  'Áp dụng định lý hạng-số chiều: $\\dim(\\ker f) = \\dim(\\mathbb{R}^4) - \\dim(\\operatorname{Im} f) = 4 - 3 = 1$.'
                ],
                finalAnswerLaTeX: '$\\dim(\\ker f) = 1$'
              }
            ],
            commonMistakesLaTeX: ['Lấy $\\dim(W)$ thay vì $\\dim(V)$ trong công thức định lý chiều.'],
            citations: [
              {
                sourceLabel: 'Đại số · Tài liệu mẫu, trang 21',
                fileName: 'dai-so.pdf',
                pageNumber: 21,
                scope: 'shared',
                excerpt: 'Ánh xạ tuyến tính là đơn ánh khi và chỉ khi hạt nhân ker(f) chỉ gồm vector không.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-ds-3.2-1',
                type: 'mcq',
                promptLaTeX: 'Cho $f: \\mathbb{R}^5 \\to \\mathbb{R}^3$ tuyến tính với $\\dim(\\ker f) = 2$. Tính $\\dim(\\operatorname{Im} f)$.',
                optionsLaTeX: ['$1$', '$2$', '$3$', '$5$'],
                hintLaTeX: 'Dùng $\\dim(\\ker f) + \\dim(\\operatorname{Im} f) = \\dim(\\mathbb{R}^5)$.',
                correctAnswerLaTeX: '$3$',
                explanationLaTeX: '$\\dim(\\operatorname{Im} f) = 5 - 2 = 3$.'
              },
              {
                id: 'q-ds-3.2-2',
                type: 'mcq',
                promptLaTeX: 'Ánh xạ tuyến tính $f$ là đơn ánh khi và chỉ khi:',
                optionsLaTeX: ['$\\ker(f) = \\{0\\}$', '$\\operatorname{Im}(f) = \\{0\\}$', '$\\dim(\\ker f) = 1$', '$f(0) = 1$'],
                hintLaTeX: 'Nhớ điều kiện hạt nhân của đơn ánh.',
                correctAnswerLaTeX: '$\\ker(f) = \\{0\\}$',
                explanationLaTeX: '$f$ đơn ánh $\\iff \\ker(f) = \\{0\\}$.'
              },
              {
                id: 'q-ds-3.2-3',
                type: 'true_false',
                promptLaTeX: 'Mọi ánh xạ tuyến tính đều thỏa mãn $f(0) = 0$.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'Thay $\\alpha = 0$ vào $f(\\alpha u) = \\alpha f(u)$.',
                correctAnswerLaTeX: 'Đúng',
                explanationLaTeX: '$f(0) = f(0 \\cdot u) = 0 \\cdot f(u) = 0$.'
              }
            ]
          },
          {
            id: 'ds-3.3',
            code: '3.3',
            title: 'Trị riêng, vector riêng và chéo hóa ma trận',
            estimatedMinutes: 45,
            prerequisites: ['ds-3.2'],
            sourcePages: [23, 24, 25],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Số $\\lambda$ là trị riêng của $A$ nếu là nghiệm phương trình đặc trưng $\\det(A - \\lambda I) = 0$. Ma trận cấp $n$ chéo hóa được khi và chỉ khi có đủ $n$ vector riêng độc lập tuyến tính: $A = P D P^{-1}$.',
            keyFormulasLaTeX: [
              '\\det(A - \\lambda I) = 0',
              'A = P D P^{-1}'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tìm các trị riêng của $A = \\begin{pmatrix} 3 & 0 \\\\ 1 & 2 \\end{pmatrix}$.',
                stepsLaTeX: [
                  'Phương trình đặc trưng: $(3 - \\lambda)(2 - \\lambda) = 0$.',
                  'Giải ra hai trị riêng phân biệt $\\lambda_1 = 3$ và $\\lambda_2 = 2$.'
                ],
                finalAnswerLaTeX: '$\\lambda_1 = 3, \\lambda_2 = 2$'
              }
            ],
            commonMistakesLaTeX: ['Xếp cột của $P$ không khớp thứ tự trị riêng trên đường chéo của $D$.'],
            citations: [
              {
                sourceLabel: 'Đại số · Tài liệu mẫu, trang 24',
                fileName: 'dai-so.pdf',
                pageNumber: 24,
                scope: 'shared',
                excerpt: 'Ma trận có n trị riêng phân biệt thì chắc chắn chéo hóa được.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-ds-3.3-1',
                type: 'mcq',
                promptLaTeX: 'Trị riêng của ma trận vuông $A$ là nghiệm của phương trình nào?',
                optionsLaTeX: ['$\\det(A - \\lambda I) = 0$', '$\\det(A + \\lambda I) = 1$', '$A\\lambda = 0$', '$\\det(A) = \\lambda$'],
                hintLaTeX: 'Viết lại $Av = \\lambda v$ thành $(A - \\lambda I)v = 0$ với $v \\ne 0$.',
                correctAnswerLaTeX: '$\\det(A - \\lambda I) = 0$',
                explanationLaTeX: 'Để tồn tại $v \\ne 0$ thỏa $(A - \\lambda I)v = 0$, cần $\\det(A - \\lambda I) = 0$.'
              },
              {
                id: 'q-ds-3.3-2',
                type: 'mcq',
                promptLaTeX: 'Tổng tất cả các trị riêng (kể cả bội) của ma trận vuông $A$ bằng gì?',
                optionsLaTeX: ['$\\det(A)$', 'Vết $\\operatorname{tr}(A)$ (tổng đường chéo chính)', '$0$', '$1$'],
                hintLaTeX: 'Nhớ định lý Vi-ét cho đa thức đặc trưng.',
                correctAnswerLaTeX: 'Vết $\\operatorname{tr}(A)$ (tổng đường chéo chính)',
                explanationLaTeX: 'Tổng các trị riêng bằng $\\operatorname{tr}(A)$, còn tích các trị riêng bằng $\\det(A)$.'
              },
              {
                id: 'q-ds-3.3-3',
                type: 'true_false',
                promptLaTeX: 'Vector không ($v = 0$) có thể được xem là một vector riêng của ma trận $A$.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'Xem lại định nghĩa vector riêng trong chương 3.',
                correctAnswerLaTeX: 'Sai',
                explanationLaTeX: 'Theo định nghĩa, vector riêng bắt buộc phải khác vector không ($v \\ne 0$).'
              }
            ]
          }
        ]
      }
    ]
  },

  // =========================================================================
  // GIẢI TÍCH 2 (GT2) — 3 chapters, 9 topics
  // =========================================================================
  {
    id: '11111111-1111-4111-8111-111111111103',
    code: 'GT2',
    title: 'Giải tích 2',
    symbol: '∂',
    accentColor: '#059669',
    subject: 'Toán đại cương',
    description: 'Hàm số nhiều biến, đạo hàm riêng, cực trị, tích phân bội hai/bội ba, tích phân đường và tích phân mặt.',
    pdfUrl: 'https://storage.miulearn.local/shared-pdfs/giai-tich-2.pdf',
    storagePath: 'shared-pdfs/giai-tich-2.pdf',
    chapters: [
      {
        id: 'gt2-ch1',
        code: '1',
        title: 'Chương 1. Hàm nhiều biến và Đạo hàm riêng',
        order: 1,
        topics: [
          {
            id: 'gt2-1.1',
            code: '1.1',
            title: 'Đạo hàm riêng và vi phân toàn phần',
            estimatedMinutes: 40,
            prerequisites: [],
            sourcePages: [1, 2, 3],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Khi tính đạo hàm riêng theo $x$ ($\\frac{\\partial f}{\\partial x}$), ta coi các biến còn lại như hằng số. Vi phân toàn phần cấp 1 của $z = f(x, y)$ là $dz = f\'_x\\,dx + f\'_y\\,dy$.',
            keyFormulasLaTeX: [
              'dz = \\frac{\\partial f}{\\partial x}\\,dx + \\frac{\\partial f}{\\partial y}\\,dy',
              '\\frac{\\partial^2 f}{\\partial x \\partial y} = \\frac{\\partial^2 f}{\\partial y \\partial x} \\; (\\text{Định lý Schwarz})'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính $z\'_x$ và $z\'_y$ của hàm $z = x^2 y + \\sin(xy)$.',
                stepsLaTeX: [
                  'Coi $y$ là hằng số: $z\'_x = 2xy + y\\cos(xy)$.',
                  'Coi $x$ là hằng số: $z\'_y = x^2 + x\\cos(xy)$.'
                ],
                finalAnswerLaTeX: '$z\'_x = 2xy + y\\cos(xy)$, $z\'_y = x^2 + x\\cos(xy)$'
              }
            ],
            commonMistakesLaTeX: ['Quên giữ các biến khác cố định khi đạo hàm riêng.'],
            citations: [
              {
                sourceLabel: 'Giải tích 2 · Tài liệu mẫu, trang 2',
                fileName: 'giai-tich-2.pdf',
                pageNumber: 2,
                scope: 'shared',
                excerpt: 'Định lý Schwarz cho phép hoán đổi thứ tự lấy đạo hàm riêng hỗn hợp khi chúng liên tục.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt2-1.1-1',
                type: 'mcq',
                promptLaTeX: 'Cho $f(x, y) = x^3 y^2$. Đạo hàm riêng $\\frac{\\partial f}{\\partial x}$ bằng:',
                optionsLaTeX: ['$3x^2 y^2$', '$2x^3 y$', '$6x^2 y$', '$3x^2$'],
                hintLaTeX: 'Coi $y^2$ là hằng số rồi đạo hàm $x^3$ theo $x$.',
                correctAnswerLaTeX: '$3x^2 y^2$',
                explanationLaTeX: '$\\frac{\\partial}{\\partial x}(x^3 y^2) = 3x^2 y^2$.'
              },
              {
                id: 'q-gt2-1.1-2',
                type: 'mcq',
                promptLaTeX: 'Cho $z = e^{xy}$. Đạo hàm riêng $z\'_y$ là:',
                optionsLaTeX: ['$x e^{xy}$', '$y e^{xy}$', '$e^{xy}$', '$xy e^{xy}$'],
                hintLaTeX: 'Áp dụng $(e^u)\'_y = u\'_y e^u$ với $u = xy$.',
                correctAnswerLaTeX: '$x e^{xy}$',
                explanationLaTeX: 'Coi $x$ cố định, $(xy)\'_y = x$, nên $z\'_y = x e^{xy}$.'
              },
              {
                id: 'q-gt2-1.1-3',
                type: 'mcq',
                promptLaTeX: 'Vi phân toàn phần $dz$ của $z = x^2 + 3y$ là:',
                optionsLaTeX: ['$2x\\,dx + 3\\,dy$', '$2x + 3$', '$2x\\,dy + 3\\,dx$', '$x^2\\,dx + 3y\\,dy$'],
                hintLaTeX: 'Áp dụng $dz = z\'_x\\,dx + z\'_y\\,dy$.',
                correctAnswerLaTeX: '$2x\\,dx + 3\\,dy$',
                explanationLaTeX: '$z\'_x = 2x$ và $z\'_y = 3$, suy ra $dz = 2x\\,dx + 3\\,dy$.'
              }
            ]
          },
          {
            id: 'gt2-1.2',
            code: '1.2',
            title: 'Đạo hàm hàm hợp, hàm ẩn và vector Gradient',
            estimatedMinutes: 40,
            prerequisites: ['gt2-1.1'],
            sourcePages: [4, 5, 6],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Vector $\\nabla f = (f\'_x, f\'_y, f\'_z)$ chỉ hướng tăng nhanh nhất của hàm số. Đạo hàm theo hướng đơn vị $\\vec{u}$ là $\\frac{\\partial f}{\\partial \\vec{u}} = \\nabla f \\cdot \\vec{u}$.',
            keyFormulasLaTeX: [
              '\\nabla f(x, y) = \\left(\\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y}\\right)',
              '\\frac{\\partial f}{\\partial \\vec{u}} = \\nabla f \\cdot \\vec{u} \\; (\\|\\vec{u}\\| = 1)'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính $\\nabla f(1, 2)$ với $f(x, y) = x^2 + xy$.',
                stepsLaTeX: [
                  'Tính $f\'_x = 2x + y$ và $f\'_y = x$.',
                  'Thay $(1, 2)$: $f\'_x(1, 2) = 4$, $f\'_y(1, 2) = 1$.'
                ],
                finalAnswerLaTeX: '$\\nabla f(1, 2) = (4, 1)$'
              }
            ],
            commonMistakesLaTeX: ['Quên chuẩn hóa vector hướng $\\vec{v}$ thành vector đơn vị $\\vec{u} = \\frac{\\vec{v}}{\\|\\vec{v}\\|}$.'],
            citations: [
              {
                sourceLabel: 'Giải tích 2 · Tài liệu mẫu, trang 5',
                fileName: 'giai-tich-2.pdf',
                pageNumber: 5,
                scope: 'shared',
                excerpt: 'Độ lớn của vector gradient chính là tốc độ tăng lớn nhất của hàm tại điểm đang xét.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt2-1.2-1',
                type: 'mcq',
                promptLaTeX: 'Hướng mà hàm khả vi $f(x, y)$ tăng nhanh nhất tại điểm $M$ là hướng của:',
                optionsLaTeX: ['$\\nabla f(M)$', '$-\\nabla f(M)$', 'Vector pháp tuyến bất kỳ', 'Trục $Ox$'],
                hintLaTeX: 'Nhớ ý nghĩa hình học của vector gradient.',
                correctAnswerLaTeX: '$\\nabla f(M)$',
                explanationLaTeX: 'Vì $\\nabla f \\cdot \\vec{u} = \\|\\nabla f\\|\\cos\\theta$ đạt cực đại khi $\\theta = 0$.'
              },
              {
                id: 'q-gt2-1.2-2',
                type: 'mcq',
                promptLaTeX: 'Nếu $F(x, y) = 0$ xác định hàm ẩn $y(x)$ với $F\'_y \\ne 0$, thì $y\'(x)$ bằng:',
                optionsLaTeX: ['$-\\frac{F\'_x}{F\'_y}$', '$\\frac{F\'_x}{F\'_y}$', '$-\\frac{F\'_y}{F\'_x}$', '$F\'_x F\'_y$'],
                hintLaTeX: 'Lấy vi phân $F\'_x\\,dx + F\'_y\\,dy = 0$ rồi rút $\\frac{dy}{dx}$.',
                correctAnswerLaTeX: '$-\\frac{F\'_x}{F\'_y}$',
                explanationLaTeX: 'Từ $F\'_x + F\'_y y\' = 0$ suy ra $y\' = -\\frac{F\'_x}{F\'_y}$.'
              },
              {
                id: 'q-gt2-1.2-3',
                type: 'mcq',
                promptLaTeX: 'Với $f(x, y) = 3x - 4y$, độ lớn $\\|\\nabla f\\|$ bằng:',
                optionsLaTeX: ['$1$', '$5$', '$7$', '$25$'],
                hintLaTeX: 'Tính $\\nabla f = (3, -4)$ rồi lấy chuẩn Euclid.',
                correctAnswerLaTeX: '$5$',
                explanationLaTeX: '$\\|\\nabla f\\| = \\sqrt{3^2 + (-4)^2} = 5$.'
              }
            ]
          },
          {
            id: 'gt2-1.3',
            code: '1.3',
            title: 'Cực trị tự do và cực trị có điều kiện Lagrange',
            estimatedMinutes: 45,
            prerequisites: ['gt2-1.2'],
            sourcePages: [7, 8, 9],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Tìm điểm dừng bằng hệ $f\'_x = 0, f\'_y = 0$, sau đó đặt $A = f\'\'_{xx}, B = f\'\'_{xy}, C = f\'\'_{yy}$ và xét $\\Delta = AC - B^2$. Với cực trị có điều kiện $g(x, y) = 0$, lập hàm Lagrange $L = f + \\lambda g$.',
            keyFormulasLaTeX: [
              '\\Delta = AC - B^2 > 0: \\; A > 0 \\text{ (cực tiểu)}, \\; A < 0 \\text{ (cực đại)}',
              'L(x, y, \\lambda) = f(x, y) + \\lambda g(x, y)'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tìm cực trị tự do của $f(x, y) = x^2 + y^2 - 2x + 4y$.',
                stepsLaTeX: [
                  'Giải hệ $f\'_x = 2x - 2 = 0$, $f\'_y = 2y + 4 = 0 \\implies M(1, -2)$.',
                  'Ta có $A = 2, B = 0, C = 2 \\implies \\Delta = 4 > 0$ và $A = 2 > 0$.'
                ],
                finalAnswerLaTeX: 'Đạt cực tiểu tại $M(1, -2)$ với $f_{\\min} = -5$'
              }
            ],
            commonMistakesLaTeX: ['Nhầm dấu $\\Delta = B^2 - AC$ với $\\Delta = AC - B^2$ khi kết luận cực trị.'],
            citations: [
              {
                sourceLabel: 'Giải tích 2 · Tài liệu mẫu, trang 8',
                fileName: 'giai-tich-2.pdf',
                pageNumber: 8,
                scope: 'shared',
                excerpt: 'Điều kiện đủ cấp hai xác định rõ cực đại, cực tiểu hoặc điểm yên ngựa tại điểm dừng.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt2-1.3-1',
                type: 'mcq',
                promptLaTeX: 'Tại điểm dừng $M_0$ có $A = 2, B = 1, C = 3$. Kết luận nào đúng?',
                optionsLaTeX: ['Cực tiểu', 'Cực đại', 'Điểm yên ngựa', 'Chưa kết luận được'],
                hintLaTeX: 'Tính $\\Delta = AC - B^2$ và xét dấu của $A$.',
                correctAnswerLaTeX: 'Cực tiểu',
                explanationLaTeX: '$\\Delta = 2\\cdot 3 - 1^2 = 5 > 0$ và $A = 2 > 0$, suy ra $M_0$ là điểm cực tiểu.'
              },
              {
                id: 'q-gt2-1.3-2',
                type: 'mcq',
                promptLaTeX: 'Nếu tại điểm dừng có $\\Delta = AC - B^2 < 0$, điểm đó là:',
                optionsLaTeX: ['Cực đại', 'Cực tiểu', 'Không phải cực trị (điểm yên ngựa)', 'Cần xét đạo hàm cấp 3'],
                hintLaTeX: 'Khi $AC - B^2 < 0$, vi phân cấp hai đổi dấu.',
                correctAnswerLaTeX: 'Không phải cực trị (điểm yên ngựa)',
                explanationLaTeX: '$\\Delta < 0$ khẳng định điểm dừng không phải cực trị.'
              },
              {
                id: 'q-gt2-1.3-3',
                type: 'mcq',
                promptLaTeX: 'Trong phương pháp nhân tử Lagrange tìm cực trị $f(x,y)$ với $g(x,y)=0$, hàm phụ có dạng:',
                optionsLaTeX: ['$L = f + \\lambda g$', '$L = f \\cdot g$', '$L = f / g$', '$L = f\' + g\'$'],
                hintLaTeX: 'Kết hợp hàm mục tiêu với bội $\\lambda$ của hàm ràng buộc.',
                correctAnswerLaTeX: '$L = f + \\lambda g$',
                explanationLaTeX: 'Hàm Lagrange là $L(x, y, \\lambda) = f(x, y) + \\lambda g(x, y)$.'
              }
            ]
          }
        ]
      },
      {
        id: 'gt2-ch2',
        code: '2',
        title: 'Chương 2. Tích phân bội hai và bội ba',
        order: 2,
        topics: [
          {
            id: 'gt2-2.1',
            code: '2.1',
            title: 'Tích phân kép trong tọa độ Descartes',
            estimatedMinutes: 40,
            prerequisites: ['gt2-1.1'],
            sourcePages: [10, 11, 12],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Định lý Fubini chuyển tích phân kép $\\iint_D f(x, y)\\,dx\\,dy$ thành hai tích phân lặp một biến liên tiếp. Đổi thứ tự lấy tích phân giúp xử lý các hàm không có nguyên hàm sơ cấp theo biến ban đầu.',
            keyFormulasLaTeX: [
              '\\iint_D f(x,y)\\,dx\\,dy = \\int_a^b dx \\int_{y_1(x)}^{y_2(x)} f(x,y)\\,dy'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính $I = \\iint_D xy\\,dx\\,dy$ với $D = [0, 1] \\times [0, 2]$.',
                stepsLaTeX: [
                  'Vì miền là hình chữ nhật và hàm tách biến: $I = \\left(\\int_0^1 x\\,dx\\right)\\left(\\int_0^2 y\\,dy\\right)$.',
                  'Tính từng tích phân: $\\frac{1}{2} \\cdot 2 = 1$.'
                ],
                finalAnswerLaTeX: '$I = 1$'
              }
            ],
            commonMistakesLaTeX: ['Đặt cận ngoài phụ thuộc vào biến của tích phân trong.'],
            citations: [
              {
                sourceLabel: 'Giải tích 2 · Tài liệu mẫu, trang 11',
                fileName: 'giai-tich-2.pdf',
                pageNumber: 11,
                scope: 'shared',
                excerpt: 'Cận của tích phân lớp ngoài cùng luôn phải là các hằng số.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt2-2.1-1',
                type: 'mcq',
                promptLaTeX: 'Tính $\\iint_{[0,2]\\times[0,3]} 1\\,dx\\,dy$.',
                optionsLaTeX: ['$5$', '$6$', '$3$', '$2$'],
                hintLaTeX: 'Tích phân kép của hằng số $1$ trên miền $D$ chính là diện tích miền $D$.',
                correctAnswerLaTeX: '$6$',
                explanationLaTeX: 'Diện tích hình chữ nhật $[0,2]\\times[0,3]$ là $2 \\times 3 = 6$.'
              },
              {
                id: 'q-gt2-2.1-2',
                type: 'mcq',
                promptLaTeX: 'Khi tính tích phân lặp $\\int_a^b dx \\int_{y_1(x)}^{y_2(x)} f(x,y)\\,dy$, biến nào được coi là hằng số ở lớp trong?',
                optionsLaTeX: ['$x$', '$y$', 'Cả hai', 'Không có'],
                hintLaTeX: 'Lớp trong lấy tích phân theo $dy$.',
                correctAnswerLaTeX: '$x$',
                explanationLaTeX: 'Lớp trong tích phân theo $y$ nên $x$ giữ cố định.'
              },
              {
                id: 'q-gt2-2.1-3',
                type: 'mcq',
                promptLaTeX: 'Tính $\\int_0^1 dx \\int_0^1 (x + y)\\,dy$.',
                optionsLaTeX: ['$0$', '$\\frac{1}{2}$', '$1$', '$2$'],
                hintLaTeX: 'Tính lớp trong: $\\left[xy + \\frac{y^2}{2}\\right]_0^1 = x + \\frac{1}{2}$.',
                correctAnswerLaTeX: '$1$',
                explanationLaTeX: '$\\int_0^1 (x + \\frac{1}{2})\\,dx = \\frac{1}{2} + \\frac{1}{2} = 1$.'
              }
            ]
          },
          {
            id: 'gt2-2.2',
            code: '2.2',
            title: 'Đổi biến tọa độ cực trong tích phân kép',
            estimatedMinutes: 45,
            prerequisites: ['gt2-2.1'],
            sourcePages: [13, 14, 15],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Khi miền $D$ là hình tròn hoặc hình quạt và hàm chứa $x^2 + y^2$, ta đổi sang tọa độ cực $x = r\\cos\\varphi, y = r\\sin\\varphi$ với định thức Jacobi $J = r$.',
            keyFormulasLaTeX: [
              'x = r\\cos\\varphi, \\quad y = r\\sin\\varphi, \\quad dx\\,dy = r\\,dr\\,d\\varphi'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính $I = \\iint_{x^2+y^2 \\le 4} (x^2 + y^2)\\,dx\\,dy$.',
                stepsLaTeX: [
                  'Đổi tọa độ cực: $0 \\le \\varphi \\le 2\\pi$, $0 \\le r \\le 2$, $x^2+y^2 = r^2$, $dx\\,dy = r\\,dr\\,d\\varphi$.',
                  '$I = \\int_0^{2\\pi} d\\varphi \\int_0^2 r^3\\,dr = 2\\pi \\cdot \\left[\\frac{r^4}{4}\\right]_0^2 = 8\\pi$.'
                ],
                finalAnswerLaTeX: '$I = 8\\pi$'
              }
            ],
            commonMistakesLaTeX: ['Quên nhân thêm định thức Jacobi $r$ khi đổi sang tọa độ cực!'],
            citations: [
              {
                sourceLabel: 'Giải tích 2 · Tài liệu mẫu, trang 14',
                fileName: 'giai-tich-2.pdf',
                pageNumber: 14,
                scope: 'shared',
                excerpt: 'Yếu tố diện tích trong tọa độ cực luôn là dS = r dr dphi.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt2-2.2-1',
                type: 'mcq',
                promptLaTeX: 'Định thức Jacobi $|J|$ của phép đổi tọa độ cực $x = r\\cos\\varphi, y = r\\sin\\varphi$ là:',
                optionsLaTeX: ['$1$', '$r$', '$r^2$', '$r\\sin\\varphi$'],
                hintLaTeX: 'Tính định thức $\\det\\begin{pmatrix}\\cos\\varphi & -r\\sin\\varphi\\\\ \\sin\\varphi & r\\cos\\varphi\\end{pmatrix}$.',
                correctAnswerLaTeX: '$r$',
                explanationLaTeX: '$|J| = r(\\cos^2\\varphi + \\sin^2\\varphi) = r$.'
              },
              {
                id: 'q-gt2-2.2-2',
                type: 'mcq',
                promptLaTeX: 'Tính $\\iint_{x^2+y^2 \\le 1} e^{x^2+y^2}\\,dx\\,dy$.',
                optionsLaTeX: ['$\\pi(e - 1)$', '$2\\pi(e - 1)$', '$\\pi e$', '$e - 1$'],
                hintLaTeX: 'Chuyển sang tọa độ cực để có tích phân $\\int_0^1 r e^{r^2}\\,dr$.',
                correctAnswerLaTeX: '$\\pi(e - 1)$',
                explanationLaTeX: '$2\\pi \\int_0^1 r e^{r^2} dr = \\pi [e^{r^2}]_0^1 = \\pi(e - 1)$.'
              },
              {
                id: 'q-gt2-2.2-3',
                type: 'mcq',
                promptLaTeX: 'Đường tròn $x^2 + y^2 = 2x$ có phương trình trong tọa độ cực là:',
                optionsLaTeX: ['$r = 2$', '$r = 2\\cos\\varphi$', '$r = 2\\sin\\varphi$', '$r^2 = 2$'],
                hintLaTeX: 'Thay $x^2+y^2 = r^2$ và $x = r\\cos\\varphi$.',
                correctAnswerLaTeX: '$r = 2\\cos\\varphi$',
                explanationLaTeX: '$r^2 = 2r\\cos\\varphi \\implies r = 2\\cos\\varphi$.'
              }
            ]
          },
          {
            id: 'gt2-2.3',
            code: '2.3',
            title: 'Tích phân bội ba trong tọa độ trụ và cầu',
            estimatedMinutes: 45,
            prerequisites: ['gt2-2.2'],
            sourcePages: [16, 17, 18],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Tọa độ trụ phù hợp miền trụ/paraboloid với $dV = r\\,dr\\,d\\varphi\\,dz$. Tọa độ cầu phù hợp miền cầu/nón với $dV = \\rho^2 \\sin\\theta\\,d\\rho\\,d\\theta\\,d\\varphi$.',
            keyFormulasLaTeX: [
              '\\text{Trụ: } dV = r\\,dr\\,d\\varphi\\,dz',
              '\\text{Cầu: } dV = \\rho^2\\sin\\theta\\,d\\rho\\,d\\theta\\,d\\varphi'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Viết công thức tính thể tích khối cầu bán kính $R$ bằng tọa độ cầu.',
                stepsLaTeX: [
                  'Cận: $0 \\le \\varphi \\le 2\\pi$, $0 \\le \\theta \\le \\pi$, $0 \\le \\rho \\le R$.',
                  '$V = 2\\pi \\cdot \\left[-\\cos\\theta\\right]_0^\\pi \\cdot \\frac{R^3}{3} = \\frac{4}{3}\\pi R^3$.'
                ],
                finalAnswerLaTeX: '$V = \\frac{4}{3}\\pi R^3$'
              }
            ],
            commonMistakesLaTeX: ['Nhầm góc kinh độ $\\varphi \\in [0, 2\\pi]$ với góc cực $\\theta \\in [0, \\pi]$.'],
            citations: [
              {
                sourceLabel: 'Giải tích 2 · Tài liệu mẫu, trang 17',
                fileName: 'giai-tich-2.pdf',
                pageNumber: 17,
                scope: 'shared',
                excerpt: 'Jacobi trong tọa độ cầu bằng rho^2 sin(theta).'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt2-2.3-1',
                type: 'mcq',
                promptLaTeX: 'Yếu tố thể tích $dV$ trong tọa độ cầu là:',
                optionsLaTeX: ['$\\rho\\,d\\rho\\,d\\theta\\,d\\varphi$', '$\\rho^2\\sin\\theta\\,d\\rho\\,d\\theta\\,d\\varphi$', '$\\rho^2\\cos\\theta\\,d\\rho\\,d\\theta\\,d\\varphi$', '$r\\,dr\\,d\\varphi\\,dz$'],
                hintLaTeX: 'Nhớ yếu tố Jacobi của tọa độ cầu gồm bình phương bán kính và $\\sin\\theta$.',
                correctAnswerLaTeX: '$\\rho^2\\sin\\theta\\,d\\rho\\,d\\theta\\,d\\varphi$',
                explanationLaTeX: 'Định thức Jacobi của tọa độ cầu là $\\rho^2\\sin\\theta$.'
              },
              {
                id: 'q-gt2-2.3-2',
                type: 'mcq',
                promptLaTeX: 'Miền giới hạn bởi $z = x^2 + y^2$ và $z = 4$ thuận tiện nhất khi dùng hệ tọa độ nào?',
                optionsLaTeX: ['Tọa độ trụ', 'Tọa độ cầu', 'Tọa độ Descartes', 'Không đổi biến'],
                hintLaTeX: 'Phương trình có dạng $z = r^2$, rất đẹp khi giữ nguyên $z$ và đổi $(x,y)$ sang cực.',
                correctAnswerLaTeX: 'Tọa độ trụ',
                explanationLaTeX: 'Trong tọa độ trụ, cận trở thành $r^2 \\le z \\le 4$ và $0 \\le r \\le 2$.'
              },
              {
                id: 'q-gt2-2.3-3',
                type: 'mcq',
                promptLaTeX: 'Góc cực $\\theta$ (góc hợp với tia $Oz^+$) của toàn bộ khối cầu chạy trong đoạn nào?',
                optionsLaTeX: ['$[0, \\pi]$', '$[0, 2\\pi]$', '$[-\\pi, \\pi]$', '$[0, \\pi/2]$'],
                hintLaTeX: 'Từ cực Bắc ($\\theta=0$) xuống cực Nam ($\\theta=\\pi$).',
                correctAnswerLaTeX: '$[0, \\pi]$',
                explanationLaTeX: 'Góc cực $\\theta \\in [0, \\pi]$, còn góc phương vị $\\varphi \\in [0, 2\\pi]$.'
              }
            ]
          }
        ]
      },
      {
        id: 'gt2-ch3',
        code: '3',
        title: 'Chương 3. Tích phân đường và Tích phân mặt',
        order: 3,
        topics: [
          {
            id: 'gt2-3.1',
            code: '3.1',
            title: 'Tích phân đường loại 1 và loại 2',
            estimatedMinutes: 40,
            prerequisites: ['gt2-2.1'],
            sourcePages: [19, 20, 21],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Tích phân đường loại 1 ($\\int_C f\\,ds$) không phụ thuộc chiều cung; tích phân đường loại 2 ($\\int_C P\\,dx + Q\\,dy$) đổi dấu khi đảo chiều cung và biểu diễn công của lực.',
            keyFormulasLaTeX: [
              'ds = \\sqrt{(x\'(t))^2 + (y\'(t))^2}\\,dt',
              '\\int_C P\\,dx + Q\\,dy = \\int_{t_1}^{t_2} [P(x(t),y(t))x\'(t) + Q(x(t),y(t))y\'(t)]\\,dt'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính $\\int_C x\\,dx + y\\,dy$ dọc đoạn thẳng từ $(0, 0)$ đến $(1, 2)$.',
                stepsLaTeX: [
                  'Tham số hóa: $x = t, y = 2t$ với $t \\in [0, 1]$, $dx = dt, dy = 2dt$.',
                  'Thay vào: $\\int_0^1 (t + 4t)\\,dt = \\int_0^1 5t\\,dt = \\frac{5}{2}$.'
                ],
                finalAnswerLaTeX: '$\\frac{5}{2}$'
              }
            ],
            commonMistakesLaTeX: ['Quên đổi dấu tích phân đường loại 2 khi đảo hướng đường cong.'],
            citations: [
              {
                sourceLabel: 'Giải tích 2 · Tài liệu mẫu, trang 20',
                fileName: 'giai-tich-2.pdf',
                pageNumber: 20,
                scope: 'shared',
                excerpt: 'Tham số hóa cung là bước chung để quy tích phân đường về tích phân xác định một biến.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt2-3.1-1',
                type: 'mcq',
                promptLaTeX: 'Khi đảo chiều đường cong $C$, tích phân đường loại 2 thay đổi thế nào?',
                optionsLaTeX: ['Không đổi', 'Đổi dấu', 'Bằng 0', 'Nhân đôi'],
                hintLaTeX: 'Tích phân đường loại 2 có phụ thuộc định hướng đường đi.',
                correctAnswerLaTeX: 'Đổi dấu',
                explanationLaTeX: '$\\int_{-C} P\\,dx + Q\\,dy = -\\int_C P\\,dx + Q\\,dy$.'
              },
              {
                id: 'q-gt2-3.1-2',
                type: 'mcq',
                promptLaTeX: 'Nếu $f(x, y) = 1$, tích phân đường loại 1 $\\int_C 1\\,ds$ biểu thị đại lượng gì?',
                optionsLaTeX: ['Độ dài cung $C$', 'Diện tích miền bao bởi $C$', 'Công của lực', 'Luôn bằng 0'],
                hintLaTeX: '$ds$ là vi phân độ dài cung.',
                correctAnswerLaTeX: 'Độ dài cung $C$',
                explanationLaTeX: 'Tổng các vi phân cung $ds$ chính là độ dài của cung $C$.'
              },
              {
                id: 'q-gt2-3.1-3',
                type: 'true_false',
                promptLaTeX: 'Tích phân đường loại 1 phụ thuộc vào hướng đi trên cung $C$.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'Vi phân $ds = \\sqrt{x\'^2 + y\'^2}\\,dt$ luôn dương.',
                correctAnswerLaTeX: 'Sai',
                explanationLaTeX: 'Tích phân đường loại 1 không phụ thuộc chiều cung.'
              }
            ]
          },
          {
            id: 'gt2-3.2',
            code: '3.2',
            title: 'Công thức Green và tích phân không phụ thuộc đường đi',
            estimatedMinutes: 45,
            prerequisites: ['gt2-3.1'],
            sourcePages: [22, 23, 24],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Công thức Green biến tích phân đường loại 2 dọc biên kín định hướng dương $\\partial D$ thành tích phân kép trên miền $D$. Nếu $Q\'_x = P\'_y$ trên miền đơn liên thì tích phân đường không phụ thuộc đường đi.',
            keyFormulasLaTeX: [
              '\\oint_{\\partial D^+} P\\,dx + Q\\,dy = \\iint_D \\left(\\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}\\right) dx\\,dy'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính $I = \\oint_{x^2+y^2=1^+} (-y\\,dx + x\\,dy)$ theo chiều ngược kim đồng hồ.',
                stepsLaTeX: [
                  'Ta có $P = -y \\implies P\'_y = -1$, $Q = x \\implies Q\'_x = 1$.',
                  'Theo Green: $I = \\iint_{x^2+y^2 \\le 1} (1 - (-1))\\,dx\\,dy = 2 \\cdot \\pi (1^2) = 2\\pi$.'
                ],
                finalAnswerLaTeX: '$I = 2\\pi$'
              }
            ],
            commonMistakesLaTeX: ['Viết ngược dấu $P\'_y - Q\'_x$ hoặc quên dấu trừ khi biên định hướng âm (cùng chiều kim đồng hồ).'],
            citations: [
              {
                sourceLabel: 'Giải tích 2 · Tài liệu mẫu, trang 23',
                fileName: 'giai-tich-2.pdf',
                pageNumber: 23,
                scope: 'shared',
                excerpt: 'Công thức Green là cầu nối quan trọng giữa tích phân đường loại 2 và tích phân kép.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt2-3.2-1',
                type: 'mcq',
                promptLaTeX: 'Điều kiện để $P\\,dx + Q\\,dy$ là vi phân toàn phần trên miền đơn liên là:',
                optionsLaTeX: ['$Q\'_x = P\'_y$', '$P\'_x = Q\'_y$', '$P + Q = 0$', '$Q\'_x + P\'_y = 0$'],
                hintLaTeX: 'Cho biểu thức dưới dấu tích phân kép trong công thức Green bằng 0.',
                correctAnswerLaTeX: '$Q\'_x = P\'_y$',
                explanationLaTeX: 'Khi $Q\'_x = P\'_y$ trên miền đơn liên, tích phân dọc mọi đường kín bằng 0.'
              },
              {
                id: 'q-gt2-3.2-2',
                type: 'mcq',
                promptLaTeX: 'Trong công thức Green với chiều dương biên ngoài $\\partial D$, chiều đi đúng là:',
                optionsLaTeX: ['Ngược chiều kim đồng hồ (miền $D$ ở bên trái)', 'Cùng chiều kim đồng hồ', 'Tùy ý', 'Đi từ trái sang phải'],
                hintLaTeX: 'Quy tắc người đi dọc biên nhìn thấy miền $D$ ở phía tay trái.',
                correctAnswerLaTeX: 'Ngược chiều kim đồng hồ (miền $D$ ở bên trái)',
                explanationLaTeX: 'Chiều dương quy ước là chiều giữ miền $D$ nằm ở bên trái.'
              },
              {
                id: 'q-gt2-3.2-3',
                type: 'mcq',
                promptLaTeX: 'Với $P = 2xy, Q = x^2$, giá trị của $\\oint_C (2xy\\,dx + x^2\\,dy)$ dọc đường tròn $x^2+y^2=9$ bằng:',
                optionsLaTeX: ['$0$', '$9\\pi$', '$18\\pi$', '$27\\pi$'],
                hintLaTeX: 'Tính $Q\'_x - P\'_y$ rồi áp dụng công thức Green.',
                correctAnswerLaTeX: '$0$',
                explanationLaTeX: 'Ta có $Q\'_x = 2x$ và $P\'_y = 2x$, suy ra $Q\'_x - P\'_y = 0 \\implies I = 0$.'
              }
            ]
          },
          {
            id: 'gt2-3.3',
            code: '3.3',
            title: 'Tích phân mặt và Định lý Ostrogradsky–Gauss',
            estimatedMinutes: 45,
            prerequisites: ['gt2-2.3', 'gt2-3.2'],
            sourcePages: [25, 26, 27],
            isExamFocus: true,
            summaryMarkdownLaTeX:
              'Định lý Ostrogradsky–Gauss (Divergence Theorem) chuyển thông lượng trường vector qua mặt kín $S$ hướng ra ngoài thành tích phân bội ba của $\\operatorname{div}\\vec{F}$ trên khối $V$.',
            keyFormulasLaTeX: [
              '\\oiint_{S^+} (P\\,dy\\,dz + Q\\,dz\\,dx + R\\,dx\\,dy) = \\iiint_V \\left(\\frac{\\partial P}{\\partial x} + \\frac{\\partial Q}{\\partial y} + \\frac{\\partial R}{\\partial z}\\right) dV'
            ],
            workedExamples: [
              {
                problemLaTeX: 'Tính thông lượng của $\\vec{F} = (x, y, z)$ qua mặt cầu $x^2+y^2+z^2 = 1$ hướng ra ngoài.',
                stepsLaTeX: [
                  'Tính $\\operatorname{div}\\vec{F} = 1 + 1 + 1 = 3$.',
                  'Theo Ostrogradsky: $\\Phi = \\iiint_V 3\\,dV = 3 \\cdot \\frac{4}{3}\\pi(1^3) = 4\\pi$.'
                ],
                finalAnswerLaTeX: '$\\Phi = 4\\pi$'
              }
            ],
            commonMistakesLaTeX: ['Áp dụng Ostrogradsky cho mặt hở mà quên bổ sung mặt nắp rồi trừ đi.'],
            citations: [
              {
                sourceLabel: 'Giải tích 2 · Tài liệu mẫu, trang 26',
                fileName: 'giai-tich-2.pdf',
                pageNumber: 26,
                scope: 'shared',
                excerpt: 'Công thức Ostrogradsky–Gauss yêu cầu mặt tích phân phải là mặt kín trơn từng mảnh.'
              }
            ],
            sampleMicroQuiz: [
              {
                id: 'q-gt2-3.3-1',
                type: 'mcq',
                promptLaTeX: 'Tính $\\operatorname{div}\\vec{F}$ của trường vector $\\vec{F} = (2x, 3y, -z)$.',
                optionsLaTeX: ['$4$', '$5$', '$6$', '$0$'],
                hintLaTeX: 'Cộng 3 đạo hàm riêng $P\'_x + Q\'_y + R\'_z$.',
                correctAnswerLaTeX: '$4$',
                explanationLaTeX: '$\\operatorname{div}\\vec{F} = 2 + 3 + (-1) = 4$.'
              },
              {
                id: 'q-gt2-3.3-2',
                type: 'mcq',
                promptLaTeX: 'Thông lượng của $\\vec{F} = (x, 2y, 3z)$ qua mặt cầu đơn vị (thể tích $\\frac{4\\pi}{3}$) hướng ra ngoài là:',
                optionsLaTeX: ['$4\\pi$', '$8\\pi$', '$6\\pi$', '$2\\pi$'],
                hintLaTeX: 'Tính $\\operatorname{div}\\vec{F} = 6$ rồi nhân với thể tích khối cầu.',
                correctAnswerLaTeX: '$8\\pi$',
                explanationLaTeX: '$\\Phi = 6 \\cdot \\frac{4\\pi}{3} = 8\\pi$.'
              },
              {
                id: 'q-gt2-3.3-3',
                type: 'true_false',
                promptLaTeX: 'Nếu mặt kín $S$ hướng vào trong thì công thức Ostrogradsky cần thêm dấu trừ phía trước tích phân bội ba.',
                optionsLaTeX: ['Đúng', 'Sai'],
                hintLaTeX: 'Định lý chuẩn quy ước pháp tuyến hướng ra ngoài khối $V$.',
                correctAnswerLaTeX: 'Đúng',
                explanationLaTeX: 'Đổi hướng pháp tuyến từ ngoài vào trong sẽ làm đổi dấu tích phân mặt loại 2.'
              }
            ]
          }
        ]
      }
    ]
  }
];

/**
 * Normalizes a base course entry into the exact row shape stored in PostgreSQL `base_courses`.
 */
export function buildBaseCourseRow(course) {
  let topicCount = 0;
  let estimatedTotalMinutes = 0;
  const sampleContents = {};
  const sampleQuizzes = {};

  const chapters = (course.chapters || []).map((ch, chIdx) => {
    const chapterId = ch.id || `${course.code.toLowerCase()}-ch${ch.order || chIdx + 1}`;
    let chMinutes = 0;

    const topics = (ch.topics || []).map((t, tIdx) => {
      const topicKey = t.id || `${course.code.toLowerCase()}-${t.code || `${chIdx + 1}.${tIdx + 1}`}`;
      const mins = Number(t.estimatedMinutes) || 35;
      topicCount += 1;
      chMinutes += mins;
      estimatedTotalMinutes += mins;

      sampleContents[topicKey] = {
        summaryMarkdownLaTeX: t.summaryMarkdownLaTeX || '',
        keyFormulasLaTeX: t.keyFormulasLaTeX || [],
        workedExamples: t.workedExamples || [],
        commonMistakesLaTeX: t.commonMistakesLaTeX || [],
        citations: t.citations || []
      };

      if (Array.isArray(t.sampleMicroQuiz) && t.sampleMicroQuiz.length > 0) {
        sampleQuizzes[topicKey] = t.sampleMicroQuiz.map((q, qIdx) => ({
          id: q.id || `q-${topicKey}-${qIdx + 1}`,
          questionHash: q.questionHash || `${topicKey}-q${qIdx + 1}`,
          type: q.type || 'mcq',
          promptLaTeX: q.promptLaTeX,
          optionsLaTeX: q.optionsLaTeX || null,
          hintLaTeX: q.hintLaTeX || 'Đọc kỹ định nghĩa và công thức cốt lõi trong bài học.',
          correctAnswerLaTeX: q.correctAnswerLaTeX,
          explanationLaTeX: q.explanationLaTeX || '',
          sourceCitation: q.sourceCitation || (t.citations && t.citations[0]) || {
            sourceLabel: `${course.title} · Tài liệu mẫu`,
            fileName: `${course.code.toLowerCase()}.pdf`,
            pageNumber: (t.sourcePages && t.sourcePages[0]) || 1
          }
        }));
      }

      return {
        id: topicKey,
        code: String(t.code || `${chIdx + 1}.${tIdx + 1}`),
        title: t.title,
        estimatedMinutes: mins,
        prerequisites: Array.isArray(t.prerequisites) ? t.prerequisites : [],
        sourcePages: Array.isArray(t.sourcePages) ? t.sourcePages : [],
        isExamFocus: Boolean(t.isExamFocus),
        sourceRefs: (t.citations || []).map((c) => ({
          sourceLabel: c.sourceLabel,
          fileName: c.fileName,
          pageNumber: c.pageNumber,
          scope: c.scope || 'shared'
        }))
      };
    });

    return {
      id: chapterId,
      code: String(ch.code || chIdx + 1),
      title: ch.title,
      order: ch.order || chIdx + 1,
      totalEstimatedMinutes: chMinutes,
      topics
    };
  });

  return {
    id: course.id,
    code: course.code,
    title: course.title,
    symbol: course.symbol || '∫',
    accent_color: course.accentColor || '#2563EB',
    description: course.description || '',
    subject: course.subject || 'Toán đại cương',
    pdf_url: course.pdfUrl || '',
    storage_path: course.storagePath || '',
    chapter_count: chapters.length,
    topic_count: topicCount,
    estimated_total_minutes: estimatedTotalMinutes,
    base_syllabus_tree: { chapters },
    sample_contents: sampleContents,
    sample_quizzes: sampleQuizzes
  };
}
