import type { CourseData } from '../types/study';

export const LINEAR_ALGEBRA_COURSE: CourseData = {
  id: 'linear-algebra-hust',
  title: 'Đại số tuyến tính',
  description:
    'Bộ đề cương ôn thi cốt lõi gồm 5 chương trọng tâm kèm tóm tắt lý thuyết và câu hỏi trắc nghiệm kiểm tra nhanh.',
  aiGenerated: false,
  chapters: [
    {
      id: 'ch-1',
      title: 'Chương 1: Ma trận & Định thức',
      lessons: [
        {
          id: 'ch1-l1',
          chapterId: 'ch-1',
          chapterTitle: 'Chương 1: Ma trận & Định thức',
          title: 'Các phép toán ma trận & Ma trận nghịch đảo',
          baseMinutes: 40,
          keyPoints: [
            'Nhân hai ma trận A (m×n) và B (n×p) không có tính giao hoán: AB ≠ BA nói chung.',
            'Ma trận vuông A khả nghịch khi và chỉ khi det(A) ≠ 0; công thức A⁻¹ = (1/det(A)) · adj(A).',
            'Phương pháp Gauss-Jordan biến đổi [A | I] về [I | A⁻¹] giúp tìm ma trận nghịch đảo nhanh và ít sai sót.',
          ],
          quizzes: [
            {
              id: 'q-ch1-1',
              question: 'Điều kiện cần và đủ để ma trận vuông A cấp n khả nghịch là gì?',
              options: [
                'det(A) = 0',
                'det(A) ≠ 0',
                'A là ma trận đối xứng',
                'Mọi phần tử trên đường chéo chính khác 0',
              ],
              correctIndex: 1,
              explanation:
                'Ma trận vuông A khả nghịch khi và chỉ khi định thức của nó khác 0 (tương đương hạng r(A) = n).',
            },
            {
              id: 'q-ch1-2',
              question: 'Với A, B là hai ma trận vuông khả nghịch cùng cấp, (AB)⁻¹ bằng gì?',
              options: ['A⁻¹B⁻¹', 'B⁻¹A⁻¹', '(BA)⁻¹', 'AᵀBᵀ'],
              correctIndex: 1,
              explanation:
                'Nghịch đảo của tích hai ma trận bằng tích các nghịch đảo theo thứ tự ngược lại: (AB)⁻¹ = B⁻¹A⁻¹.',
            },
          ],
        },
        {
          id: 'ch1-l2',
          chapterId: 'ch-1',
          chapterTitle: 'Chương 1: Ma trận & Định thức',
          title: 'Tính định thức & Hạng của ma trận',
          baseMinutes: 35,
          keyPoints: [
            'Đổi chỗ hai hàng (hoặc hai cột) làm đổi dấu định thức; cộng bội một hàng vào hàng khác không đổi định thức.',
            'Khai triển Laplace theo hàng/cột nhiều số 0 giúp hạ bậc định thức nhanh chóng.',
            'Hạng r(A) là số hàng khác 0 sau khi đưa A về dạng bậc thang bằng các phép biến đổi sơ cấp.',
          ],
          quizzes: [
            {
              id: 'q-ch1-3',
              question: 'Cho ma trận vuông A cấp 3 có det(A) = 5. Giá trị của det(2A) là bao nhiêu?',
              options: ['10', '20', '40', '80'],
              correctIndex: 2,
              explanation:
                'Với ma trận vuông cấp n, det(kA) = kⁿ · det(A). Do đó det(2A) = 2³ · 5 = 8 · 5 = 40.',
            },
          ],
        },
      ],
    },
    {
      id: 'ch-2',
      title: 'Chương 2: Hệ phương trình tuyến tính',
      lessons: [
        {
          id: 'ch2-l1',
          chapterId: 'ch-2',
          chapterTitle: 'Chương 2: Hệ phương trình tuyến tính',
          title: 'Định lý Kronecker-Capelli & Phương pháp Gauss',
          baseMinutes: 45,
          keyPoints: [
            'Hệ AX = B có nghiệm khi và chỉ khi r(A) = r(A|B) (Định lý Kronecker-Capelli).',
            'Nếu r(A) = r(A|B) = n (số ẩn) thì hệ có nghiệm duy nhất; nếu r < n thì hệ có vô số nghiệm phụ thuộc (n − r) tham số.',
            'Hệ thuần nhất AX = 0 luôn có nghiệm tầm thường X = 0; có nghiệm không tầm thường khi và chỉ khi r(A) < n.',
          ],
          quizzes: [
            {
              id: 'q-ch2-1',
              question:
                'Hệ phương trình tuyến tính AX = B gồm 4 ẩn có r(A) = r(A|B) = 2. Kết luận nào đúng?',
              options: [
                'Hệ vô nghiệm',
                'Hệ có nghiệm duy nhất',
                'Hệ có vô số nghiệm phụ thuộc 2 tham số tự do',
                'Hệ có vô số nghiệm phụ thuộc 4 tham số tự do',
              ],
              correctIndex: 2,
              explanation:
                'Vì r(A) = r(A|B) = 2 < 4 nên hệ có vô số nghiệm với số tham số tự do là n − r = 4 − 2 = 2.',
            },
          ],
        },
      ],
    },
    {
      id: 'ch-3',
      title: 'Chương 3: Không gian Vector',
      lessons: [
        {
          id: 'ch3-l1',
          chapterId: 'ch-3',
          chapterTitle: 'Chương 3: Không gian Vector',
          title: 'Độc lập tuyến tính, Cơ sở & Số chiều',
          baseMinutes: 45,
          keyPoints: [
            'Hệ vector {v₁, ..., vₖ} độc lập tuyến tính khi c₁v₁ + ... + cₖvₖ = 0 chỉ có nghiệm tầm thường c₁ = ... = cₖ = 0.',
            'Cơ sở của không gian vector V là một hệ sinh độc lập tuyến tính; số vector trong cơ sở là số chiều dim(V).',
            'Trong ℝⁿ, mọi hệ gồm đúng n vector độc lập tuyến tính đều là một cơ sở của ℝⁿ.',
          ],
          quizzes: [
            {
              id: 'q-ch3-1',
              question: 'Trong không gian ℝ³, một hệ gồm 4 vector bất kỳ luôn có tính chất nào?',
              options: [
                'Luôn độc lập tuyến tính',
                'Luôn phụ thuộc tuyến tính',
                'Luôn là cơ sở của ℝ³',
                'Luôn chứa vector không',
              ],
              correctIndex: 1,
              explanation:
                'Số vector lớn hơn số chiều dim(ℝ³) = 3 nên hệ chắc chắn phụ thuộc tuyến tính.',
            },
          ],
        },
        {
          id: 'ch3-l2',
          chapterId: 'ch-3',
          chapterTitle: 'Chương 3: Không gian Vector',
          title: 'Tọa độ & Ma trận chuyển cơ sở',
          baseMinutes: 35,
          keyPoints: [
            'Tọa độ [v]_B của vector v trong cơ sở B = {e₁, ..., eₙ} là duy nhất.',
            'Ma trận chuyển cơ sở P từ B sang B′ có các cột là tọa độ của các vector cơ sở B′ viết theo B.',
            'Công thức đổi tọa độ: [v]_B = P · [v]_{B′}, suy ra [v]_{B′} = P⁻¹ · [v]_B.',
          ],
          quizzes: [
            {
              id: 'q-ch3-2',
              question:
                'Nếu P là ma trận chuyển cơ sở từ cơ sở B sang cơ sở B′, mối liên hệ giữa tọa độ [v]_B và [v]_{B′} là gì?',
              options: [
                '[v]_B = P · [v]_{B′}',
                '[v]_{B′} = P · [v]_B',
                '[v]_B = Pᵀ · [v]_{B′}',
                '[v]_B + [v]_{B′} = P',
              ],
              correctIndex: 0,
              explanation:
                'Theo định nghĩa ma trận chuyển cơ sở P_{B→B′}, tọa độ cũ bằng P nhân tọa độ mới: [v]_B = P · [v]_{B′}.',
            },
          ],
        },
      ],
    },
    {
      id: 'ch-4',
      title: 'Chương 4: Ánh xạ tuyến tính',
      lessons: [
        {
          id: 'ch4-l1',
          chapterId: 'ch-4',
          chapterTitle: 'Chương 4: Ánh xạ tuyến tính',
          title: 'Nhân (Ker), Ảnh (Im) & Ma trận ánh xạ tuyến tính',
          baseMinutes: 45,
          keyPoints: [
            'Ánh xạ f: V → W là tuyến tính nếu bảo toàn phép cộng và phép nhân vô hướng: f(αu + βv) = αf(u) + βf(v).',
            'Định lý số chiều (Rank-Nullity): dim(Ker f) + dim(Im f) = dim(V).',
            'Cột thứ j của ma trận ánh xạ f trong cặp cơ sở (B, C) là tọa độ [f(eⱼ)]_C.',
          ],
          quizzes: [
            {
              id: 'q-ch4-1',
              question:
                'Cho ánh xạ tuyến tính f: ℝ⁵ → ℝ³ có dim(Im f) = 3. Giá trị của dim(Ker f) là bao nhiêu?',
              options: ['0', '1', '2', '3'],
              correctIndex: 2,
              explanation:
                'Áp dụng định lý Rank-Nullity: dim(Ker f) = dim(ℝ⁵) − dim(Im f) = 5 − 3 = 2.',
            },
          ],
        },
      ],
    },
    {
      id: 'ch-5',
      title: 'Chương 5: Trị riêng & Vector riêng',
      lessons: [
        {
          id: 'ch5-l1',
          chapterId: 'ch-5',
          chapterTitle: 'Chương 5: Trị riêng & Vector riêng',
          title: 'Đa thức đặc trưng, Trị riêng & Chéo hóa ma trận',
          baseMinutes: 50,
          keyPoints: [
            'Trị riêng λ của ma trận vuông A là nghiệm của phương trình đặc trưng det(A − λI) = 0.',
            'Vector riêng ứng với λ là nghiệm khác 0 của hệ thuần nhất (A − λI)X = 0.',
            'Ma trận vuông A cấp n chéo hóa được khi và chỉ khi có đủ n vector riêng độc lập tuyến tính (tương đương A = PDP⁻¹).',
          ],
          quizzes: [
            {
              id: 'q-ch5-1',
              question: 'Phương trình đặc trưng để tìm trị riêng λ của ma trận vuông A là gì?',
              options: [
                'det(A + λI) = 0',
                'det(A − λI) = 0',
                'tr(A − λI) = 0',
                '(A − λI) = 0',
              ],
              correctIndex: 1,
              explanation:
                'Hệ (A − λI)X = 0 có nghiệm khác 0 khi và chỉ khi det(A − λI) = 0.',
            },
            {
              id: 'q-ch5-2',
              question: 'Điều kiện đủ phổ biến nhất để ma trận vuông A cấp n chéo hóa được là gì?',
              options: [
                'det(A) ≠ 0',
                'A có n trị riêng thực phân biệt',
                'A là ma trận tam giác trên',
                'Mọi trị riêng của A đều bằng 1',
              ],
              correctIndex: 1,
              explanation:
                'Các vector riêng ứng với các trị riêng phân biệt thì độc lập tuyến tính, nên n trị riêng phân biệt đảm bảo đủ n vector riêng độc lập tuyến tính để chéo hóa.',
            },
          ],
        },
      ],
    },
  ],
};
