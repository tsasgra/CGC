import type { CourseData, MasteryLevel } from '../../../types/study';
import { LINEAR_ALGEBRA_COURSE } from '../../../data/linearAlgebra';

export type CourseCardTheme = 'mint' | 'purple' | 'blue' | 'yellow';

export interface CourseItem {
  course: CourseData;
  theme: CourseCardTheme;
  artwork: 'calculus' | 'linear-algebra' | 'ai';
  badgeText: string;
  progress: number;
}

export const CALCULUS_1_COURSE: CourseData = {
  id: 'calculus-1-hust',
  title: 'Giải tích 1',
  description:
    'Đề cương ôn thi Giải tích 1 HUST gồm 5 chương trọng tâm: Giới hạn, Đạo hàm, Tích phân và Phương trình vi phân.',
  aiGenerated: false,
  chapters: [
    {
      id: 'gt1-ch1',
      title: 'Chương 1: Hàm số một biến số & Giới hạn',
      lessons: [
        {
          id: 'gt1-ch1-l1',
          chapterId: 'gt1-ch1',
          chapterTitle: 'Chương 1: Hàm số một biến số & Giới hạn',
          title: 'Giới hạn hàm số & Vô cùng bé tương đương',
          baseMinutes: 40,
          keyPoints: [
            'Sử dụng vô cùng bé tương đương khi x → 0 giúp khử dạng vô định 0/0 nhanh chóng.',
            'Không thay thế vô cùng bé trong tổng/hiệu nếu làm triệt tiêu bậc thấp nhất.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch1-l2',
          chapterId: 'gt1-ch1',
          chapterTitle: 'Chương 1: Hàm số một biến số & Giới hạn',
          title: 'Hàm số liên tục & Phân loại điểm gián đoạn',
          baseMinutes: 30,
          keyPoints: [
            'Hàm số liên tục tại x₀ khi giới hạn trái, phải bằng nhau và bằng f(x₀).',
          ],
          quizzes: [],
        },
      ],
    },
    {
      id: 'gt1-ch2',
      title: 'Chương 2: Phép tính vi phân hàm một biến',
      lessons: [
        {
          id: 'gt1-ch2-l1',
          chapterId: 'gt1-ch2',
          chapterTitle: 'Chương 2: Phép tính vi phân hàm một biến',
          title: 'Các quy tắc tính đạo hàm & Vi phân cấp cao',
          baseMinutes: 45,
          keyPoints: [
            'Công thức Leibniz tính đạo hàm cấp n của tích hai hàm số.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch2-l2',
          chapterId: 'gt1-ch2',
          chapterTitle: 'Chương 2: Phép tính vi phân hàm một biến',
          title: 'Quy tắc L’Hôpital & Khai triển Taylor - Maclaurin',
          baseMinutes: 45,
          keyPoints: [
            'Khai triển Maclaurin của eˣ, sin(x), cos(x), ln(1+x) là công cụ cốt lõi trong đề thi.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch2-l3',
          chapterId: 'gt1-ch2',
          chapterTitle: 'Chương 2: Phép tính vi phân hàm một biến',
          title: 'Khảo sát hàm số & Cực trị địa phương',
          baseMinutes: 35,
          keyPoints: [
            'Tìm tiệm cận đứng, ngang, xiên và xét dấu đạo hàm cấp 1, cấp 2.',
          ],
          quizzes: [],
        },
      ],
    },
    {
      id: 'gt1-ch3',
      title: 'Chương 3: Phép tính tích phân hàm một biến',
      lessons: [
        {
          id: 'gt1-ch3-l1',
          chapterId: 'gt1-ch3',
          chapterTitle: 'Chương 3: Phép tính tích phân hàm một biến',
          title: 'Tích phân bất định: Đổi biến & Từng phần',
          baseMinutes: 40,
          keyPoints: [
            'Ưu tiên đặt u theo thứ tự: Logarit → Đa thức → Lượng giác → Mũ.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch3-l2',
          chapterId: 'gt1-ch3',
          chapterTitle: 'Chương 3: Phép tính tích phân hàm một biến',
          title: 'Tích phân xác định & Ứng dụng hình học',
          baseMinutes: 40,
          keyPoints: [
            'Tính diện tích hình phẳng, độ dài cung và thể tích vật thể tròn xoay.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch3-l3',
          chapterId: 'gt1-ch3',
          chapterTitle: 'Chương 3: Phép tính tích phân hàm một biến',
          title: 'Tích phân suy rộng loại 1 & loại 2',
          baseMinutes: 45,
          keyPoints: [
            'Dùng tiêu chuẩn so sánh trực tiếp và so sánh giới hạn để xét sự hội tụ.',
          ],
          quizzes: [],
        },
      ],
    },
    {
      id: 'gt1-ch4',
      title: 'Chương 4: Hàm số nhiều biến số',
      lessons: [
        {
          id: 'gt1-ch4-l1',
          chapterId: 'gt1-ch4',
          chapterTitle: 'Chương 4: Hàm số nhiều biến số',
          title: 'Đạo hàm riêng & Vi phân toàn phần',
          baseMinutes: 40,
          keyPoints: [
            'Đạo hàm riêng theo x giữ y cố định và ngược lại.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch4-l2',
          chapterId: 'gt1-ch4',
          chapterTitle: 'Chương 4: Hàm số nhiều biến số',
          title: 'Cực trị tự do & Cực trị có điều kiện (Lagrange)',
          baseMinutes: 45,
          keyPoints: [
            'Xét dấu định thức Hessian AC - B² tại các điểm dừng.',
          ],
          quizzes: [],
        },
      ],
    },
    {
      id: 'gt1-ch5',
      title: 'Chương 5: Phương trình vi phân cơ bản',
      lessons: [
        {
          id: 'gt1-ch5-l1',
          chapterId: 'gt1-ch5',
          chapterTitle: 'Chương 5: Phương trình vi phân cơ bản',
          title: 'Phương trình vi phân cấp 1 tách biến & tuyến tính',
          baseMinutes: 35,
          keyPoints: [
            'Dùng công thức nghiệm tổng quát hoặc phương pháp biến thiên hằng số.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch5-l2',
          chapterId: 'gt1-ch5',
          chapterTitle: 'Chương 5: Phương trình vi phân cơ bản',
          title: 'Phương trình vi phân tuyến tính cấp 2 hệ số hằng',
          baseMinutes: 40,
          keyPoints: [
            'Giải phương trình đặc trưng tìm nghiệm thuần nhất rồi cộng nghiệm riêng.',
          ],
          quizzes: [],
        },
      ],
    },
  ],
};

export const CALCULUS_2_COURSE: CourseData = {
  id: 'calculus-2-hust',
  title: 'Giải tích 2',
  description:
    'Đề cương ôn thi Giải tích 2 HUST gồm 4 chương trọng tâm: Ứng dụng hình học, Tích phân bội, Tích phân đường và Tích phân mặt.',
  aiGenerated: false,
  chapters: [
    {
      id: 'gt2-ch1',
      title: 'Chương 1: Ứng dụng phép tính vi phân trong hình học',
      lessons: [
        {
          id: 'gt2-ch1-l1',
          chapterId: 'gt2-ch1',
          chapterTitle: 'Chương 1: Ứng dụng phép tính vi phân trong hình học',
          title: 'Tiếp tuyến, pháp tuyến đường cong & Độ cong',
          baseMinutes: 35,
          keyPoints: [
            'Viết phương trình tiếp tuyến và pháp tuyến cho đường cong tham số và hàm ẩn.',
          ],
          quizzes: [],
        },
        {
          id: 'gt2-ch1-l2',
          chapterId: 'gt2-ch1',
          chapterTitle: 'Chương 1: Ứng dụng phép tính vi phân trong hình học',
          title: 'Hình bao của họ đường cong phẳng',
          baseMinutes: 35,
          keyPoints: [
            'Khử tham số c từ hệ F(x, y, c) = 0 và F\'c(x, y, c) = 0.',
          ],
          quizzes: [],
        },
      ],
    },
    {
      id: 'gt2-ch2',
      title: 'Chương 2: Tích phân bội',
      lessons: [
        {
          id: 'gt2-ch2-l1',
          chapterId: 'gt2-ch2',
          chapterTitle: 'Chương 2: Tích phân bội',
          title: 'Tích phân kép trong tọa độ Descartes & Tọa độ cực',
          baseMinutes: 45,
          keyPoints: [
            'Đổi sang tọa độ cực x = r cosφ, y = r sinφ với Jacobian J = r.',
          ],
          quizzes: [],
        },
        {
          id: 'gt2-ch2-l2',
          chapterId: 'gt2-ch2',
          chapterTitle: 'Chương 2: Tích phân bội',
          title: 'Tích phân bội ba trong tọa độ trụ & tọa độ cầu',
          baseMinutes: 45,
          keyPoints: [
            'Nhớ định thức Jacobian tọa độ cầu J = r² sinθ.',
          ],
          quizzes: [],
        },
      ],
    },
    {
      id: 'gt2-ch3',
      title: 'Chương 3: Tích phân đường',
      lessons: [
        {
          id: 'gt2-ch3-l1',
          chapterId: 'gt2-ch3',
          chapterTitle: 'Chương 3: Tích phân đường',
          title: 'Tích phân đường loại 1 & loại 2',
          baseMinutes: 40,
          keyPoints: [
            'Tích phân đường loại 1 không phụ thuộc chiều, loại 2 đổi dấu khi đảo chiều.',
          ],
          quizzes: [],
        },
        {
          id: 'gt2-ch3-l2',
          chapterId: 'gt2-ch3',
          chapterTitle: 'Chương 3: Tích phân đường',
          title: 'Công thức Green & Điều kiện không phụ thuộc đường đi',
          baseMinutes: 40,
          keyPoints: [
            'Công thức Green chuyển tích phân đường kín sang tích phân kép trên miền D.',
          ],
          quizzes: [],
        },
      ],
    },
    {
      id: 'gt2-ch4',
      title: 'Chương 4: Tích phân mặt & Trường vectơ',
      lessons: [
        {
          id: 'gt2-ch4-l1',
          chapterId: 'gt2-ch4',
          chapterTitle: 'Chương 4: Tích phân mặt & Trường vectơ',
          title: 'Tích phân mặt loại 1, loại 2 & Công thức Ostrogradsky',
          baseMinutes: 45,
          keyPoints: [
            'Áp dụng định lý Ostrogradsky cho mặt cong kín định hướng ngoài.',
          ],
          quizzes: [],
        },
        {
          id: 'gt2-ch4-l2',
          chapterId: 'gt2-ch4',
          chapterTitle: 'Chương 4: Tích phân mặt & Trường vectơ',
          title: 'Công thức Stokes & Trường thế',
          baseMinutes: 40,
          keyPoints: [
            'Liên hệ giữa lưu số dọc biên kín và thông lượng của rot F qua mặt S.',
          ],
          quizzes: [],
        },
      ],
    },
  ],
};

export interface PresetSubjectOption {
  key: 'calculus-1' | 'linear-algebra' | 'calculus-2';
  shortLabel: string;
  symbol: string;
  theme: CourseCardTheme;
  artwork: 'calculus' | 'linear-algebra' | 'ai';
  iconBgClass: string;
  iconTextClass: string;
  course: CourseData;
}

export const PRESET_SUBJECTS: PresetSubjectOption[] = [
  {
    key: 'calculus-1',
    shortLabel: 'Giải tích 1',
    symbol: '∫',
    theme: 'mint',
    artwork: 'calculus',
    iconBgClass: 'bg-[#3B82F6]/15',
    iconTextClass: 'text-[#3B82F6]',
    course: CALCULUS_1_COURSE,
  },
  {
    key: 'linear-algebra',
    shortLabel: 'Đại số',
    symbol: 'Σ',
    theme: 'purple',
    artwork: 'linear-algebra',
    iconBgClass: 'bg-[#9B6BFF]/15',
    iconTextClass: 'text-[#9B6BFF]',
    course: LINEAR_ALGEBRA_COURSE,
  },
  {
    key: 'calculus-2',
    shortLabel: 'Giải tích 2',
    symbol: '∂',
    theme: 'mint',
    artwork: 'calculus',
    iconBgClass: 'bg-[#2EC492]/15',
    iconTextClass: 'text-[#2EC492]',
    course: CALCULUS_2_COURSE,
  },
];

export const INITIAL_COURSES: CourseItem[] = [
  {
    course: CALCULUS_1_COURSE,
    theme: 'mint',
    artwork: 'calculus',
    badgeText: 'Có sẵn · HUST',
    progress: 42,
  },
  {
    course: LINEAR_ALGEBRA_COURSE,
    theme: 'purple',
    artwork: 'linear-algebra',
    badgeText: 'Có sẵn · HUST',
    progress: 0,
  },
];

export const MASTERY_OPTIONS: {
  value: MasteryLevel;
  label: string;
  activeClass: string;
}[] = [
  {
    value: 'unknown',
    label: 'Chưa biết',
    activeClass: 'bg-[#F45D32] text-white border-[#F45D32]',
  },
  {
    value: 'forgot',
    label: 'Đã quên',
    activeClass: 'bg-[#FCD34D] text-[#111827] border-[#FCD34D]',
  },
  {
    value: 'vague',
    label: 'Mơ hồ',
    activeClass: 'bg-[#4A78FF] text-white border-[#4A78FF]',
  },
  {
    value: 'solid',
    label: 'Vững',
    activeClass: 'bg-[#2EC492] text-[#0E1117] border-[#2EC492]',
  },
];

export const SAMPLE_SYLLABUS_TEXT = `Môn: Cấu trúc dữ liệu và Giải thuật (IT3011)
Chương 1: Độ phức tạp thuật toán & Đệ quy
- Đánh giá độ phức tạp thời gian Big-O, định lý thợ (Master Theorem)
- Kỹ thuật đệ quy và quay lui (Backtracking)
Chương 2: Danh sách liên kết, Ngăn xếp & Hàng đợi
- Danh sách liên kết đơn, đôi và thao tác con trỏ
- Ứng dụng Stack (biểu thức hậu tố) và Queue (BFS)
Chương 3: Cây nhị phân & Cây tìm kiếm nhị phân (BST)
- Duyệt cây tiền tự, trung tự, hậu tự
- Chèn, xóa và cân bằng cây AVL
Chương 4: Đồ thị & Thuật toán tìm đường ngắn nhất
- Biểu diễn đồ thị, duyệt DFS và BFS
- Thuật toán Dijkstra và cây khung nhỏ nhất Prim/Kruskal`;

export function buildDemoCourseFromText(rawText: string): CourseData {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const titleLine = lines[0]?.replace(/^Môn:\s*/i, '') || 'Môn học mới (AI)';
  const chapterLines = lines.filter((l) => /^chương\s+\d+/i.test(l));

  const chapters =
    chapterLines.length > 0
      ? chapterLines.map((chTitle, idx) => {
          const chId = `ai-ch-${idx + 1}`;
          return {
            id: chId,
            title: chTitle,
            lessons: [
              {
                id: `${chId}-l1`,
                chapterId: chId,
                chapterTitle: chTitle,
                title: `Lý thuyết trọng tâm ${chTitle.split(':')[0]}`,
                baseMinutes: 40,
                keyPoints: [
                  'Tổng hợp định nghĩa và công thức cốt lõi cần nhớ.',
                  'Các dạng bài tập kinh điển thường xuất hiện trong đề thi.',
                  'Lưu ý các lỗi sai phổ biến khi trình bày bài làm.',
                ],
                quizzes: [],
              },
              {
                id: `${chId}-l2`,
                chapterId: chId,
                chapterTitle: chTitle,
                title: `Bài tập vận dụng ${chTitle.split(':')[0]}`,
                baseMinutes: 35,
                keyPoints: [
                  'Phân tích đề bài và nhận diện phương pháp giải nhanh.',
                  'Luyện tập câu hỏi trắc nghiệm kiểm tra độ nhớ.',
                ],
                quizzes: [],
              },
            ],
          };
        })
      : [
          {
            id: 'ai-ch-1',
            title: 'Chương 1: Kiến thức nền tảng',
            lessons: [
              {
                id: 'ai-ch-1-l1',
                chapterId: 'ai-ch-1',
                chapterTitle: 'Chương 1: Kiến thức nền tảng',
                title: 'Tổng quan lý thuyết & Khái niệm chính',
                baseMinutes: 40,
                keyPoints: ['Nắm vững khái niệm cốt lõi từ đề cương đã tải lên.'],
                quizzes: [],
              },
            ],
          },
          {
            id: 'ai-ch-2',
            title: 'Chương 2: Ứng dụng & Bài tập tổng hợp',
            lessons: [
              {
                id: 'ai-ch-2-l1',
                chapterId: 'ai-ch-2',
                chapterTitle: 'Chương 2: Ứng dụng & Bài tập tổng hợp',
                title: 'Giải đề mẫu & Tổng ôn',
                baseMinutes: 45,
                keyPoints: ['Ôn tập các dạng bài trọng tâm trước kỳ thi.'],
                quizzes: [],
              },
            ],
          },
        ];

  return {
    id: `ai-course-${Date.now()}`,
    title: titleLine,
    description: 'Lộ trình ôn thi được trích xuất tự động từ đề cương bằng AI.',
    aiGenerated: true,
    chapters,
  };
}

export function countLessons(course: CourseData): number {
  return course.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);
}
