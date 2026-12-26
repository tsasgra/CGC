import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  BookOpen,
  Camera,
  ChevronRight,
  Loader2,
  LogOut,
  Map,
  Pencil,
  RotateCcw,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { getEnrolledCourseCount, type UserProfile } from './userProfile';

interface ProfileModalProps {
  open: boolean;
  profile: UserProfile;
  courseCount?: number;
  email?: string;
  onClose: () => void;
  onSaveProfile: (
    next: UserProfile,
    avatarFile?: File | null,
  ) => Promise<{ ok: boolean; error?: string }> | boolean;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB (matches backend MAX_AVATAR_SIZE_MB)

export function ProfileModal({
  open,
  profile,
  courseCount,
  email,
  onClose,
  onSaveProfile,
  onNavigate,
  onLogout,
}: ProfileModalProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName);
  const [draftAvatar, setDraftAvatar] = useState<string | null>(profile.avatarUrl);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const displayedCourseCount = courseCount ?? getEnrolledCourseCount();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WebP...).');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError('Ảnh đại diện vượt quá 5 MB. Vui lòng chọn ảnh nhỏ hơn.');
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftAvatar(reader.result);
      }
    };
    reader.onerror = () => {
      setError('Không thể đọc tệp ảnh vừa chọn.');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) {
      setError('Tên hiển thị không được để trống.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await onSaveProfile(
        {
          displayName: trimmed,
          avatarUrl: draftAvatar,
        },
        selectedFile,
      );
      const ok = typeof res === 'boolean' ? res : res.ok;
      if (!ok) {
        setError(
          (typeof res === 'object' && res.error) ||
            'Không thể lưu hồ sơ. Vui lòng thử lại.',
        );
        return;
      }
      setSelectedFile(null);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setDraftName(profile.displayName);
    setDraftAvatar(profile.avatarUrl);
    setSelectedFile(null);
    setError(null);
    setEditing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#1B202C] p-6 text-[#F8FAFC] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <h2 id="profile-modal-title" className="text-xl font-bold text-white">
            Hồ sơ học tập
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Profile Summary / Inline Edit */}
        <div className="mt-5 rounded-2xl border border-white/10 bg-[#0E1117] p-4">
          {editing ? (
            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  {draftAvatar ? (
                    <img
                      src={draftAvatar}
                      alt="Xem trước ảnh đại diện"
                      className="h-16 w-16 rounded-full object-cover ring-2 ring-[#3B82F6]"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#3B82F6] text-white ring-2 ring-[#3B82F6]/40">
                      <User className="h-7 w-7" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Tải ảnh đại diện mới"
                    className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border border-[#0E1117] bg-[#FCD34D] text-[#111827] shadow hover:bg-[#FBBF24]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    aria-label="Chọn ảnh đại diện từ máy"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B202C] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E2433]"
                    >
                      <Camera className="h-3.5 w-3.5 text-[#3B82F6]" />
                      <span>Tải ảnh từ máy</span>
                    </button>
                    {draftAvatar && (
                      <button
                        type="button"
                        onClick={() => {
                          setDraftAvatar(null);
                          setSelectedFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B202C] px-3 py-1.5 text-xs font-semibold text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Khôi phục</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-display-name"
                  className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
                >
                  Tên hiển thị
                </label>
                <input
                  id="profile-display-name"
                  type="text"
                  maxLength={80}
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Nhập tên hiển thị của bạn"
                  className="w-full rounded-xl border border-white/10 bg-[#1B202C] px-3.5 py-2.5 text-sm font-medium text-white placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-[#F45D32]">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleCancelEdit}
                  className="rounded-xl border border-white/10 bg-[#1B202C] px-4 py-2 text-xs font-semibold text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-white"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B82F6] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#2563EB] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{saving ? 'Đang lưu...' : 'Lưu'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-3.5">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-white/10"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#3B82F6] text-white">
                  <User className="h-6 w-6" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-white">
                  {profile.displayName}
                </p>
                <p className="truncate text-xs font-medium text-[#94A3B8]">
                  {email ? `${email} · ` : ''}
                  {displayedCourseCount} môn học
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label="Chỉnh sửa hồ sơ"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B202C] px-3 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#3B82F6]/60 hover:bg-[#1E2433]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#3B82F6]" />
                <span>Sửa</span>
              </button>
            </div>
          )}
        </div>

        {/* Navigation Links + Logout */}
        <div className="mt-4 divide-y divide-white/10">
          <button
            type="button"
            onClick={() => onNavigate('/onboarding')}
            className="flex w-full items-center justify-between gap-3 py-3.5 text-left text-sm font-semibold text-[#F8FAFC] transition-colors hover:text-[#60A5FA]"
          >
            <span className="flex items-center gap-3">
              <SlidersHorizontal className="h-4 w-4 text-[#94A3B8]" />
              <span>Sửa khảo sát cá nhân & Lịch rảnh</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#64748B]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/roadmap')}
            className="flex w-full items-center justify-between gap-3 py-3.5 text-left text-sm font-semibold text-[#F8FAFC] transition-colors hover:text-[#60A5FA]"
          >
            <span className="flex items-center gap-3">
              <Map className="h-4 w-4 text-[#94A3B8]" />
              <span>Xem lộ trình học tập</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#64748B]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/courses')}
            className="flex w-full items-center justify-between gap-3 py-3.5 text-left text-sm font-semibold text-[#F8FAFC] transition-colors hover:text-[#60A5FA]"
          >
            <span className="flex items-center gap-3">
              <BookOpen className="h-4 w-4 text-[#94A3B8]" />
              <span>Danh sách môn học</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#64748B]" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center justify-between gap-3 pt-3.5 pb-1 text-left text-sm font-semibold text-red-500 transition-colors hover:text-red-400"
          >
            <span className="flex items-center gap-3">
              <LogOut className="h-4 w-4 text-red-500" />
              <span>Đăng xuất</span>
            </span>
            <ChevronRight className="h-4 w-4 text-red-500/70" />
          </button>
        </div>
      </div>
    </div>
  );
}
