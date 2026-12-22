import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { AuthSession } from '../types/curanote';

interface AuthModalProps {
  onClose: () => void;
  onAuthenticate: (session: AuthSession) => void;
}

export function AuthModal({ onClose, onAuthenticate }: AuthModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setError('გთხოვთ შეიყვანოთ სახელი.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('გთხოვთ შეიყვანოთ სწორი ელფოსტა.');
      return;
    }
    setError('');
    onAuthenticate({
      mode: 'user',
      name: trimmedName,
      email: trimmedEmail,
      signedInAt: new Date().toISOString(),
    });
    onClose();
  };

  const handleGuest = () => {
    onAuthenticate({
      mode: 'guest',
      name: 'სტუმარი',
      signedInAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D223A]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="animate-view-enter w-full max-w-md bg-[#F6FAFE] border border-[#BCD2E8] rounded-xl overflow-hidden">
        <div className="px-6 py-3 bg-[#DCE9F6] border-b border-[#BCD2E8] flex items-center justify-between gap-4">
          <span className="text-xs font-semibold text-[#3F5D7D]">
            არქივის სესია - სადემონსტრაციო
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="დახურვა"
            className="w-11 h-11 -mr-2 sm:mr-0 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-md text-[#3F5D7D] hover:text-[#0D223A] hover:bg-[#F6FAFE] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          <div>
            <h2 id="auth-modal-title" className="font-editorial text-2xl font-semibold text-[#0D223A]">
              ანგარიშში შესვლა
            </h2>
            <p className="text-sm text-[#3F5D7D] mt-1">
              დემო სესია ინახება მხოლოდ თქვენს ბრაუზერში.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-[#0D223A] mb-1.5">
                სახელი
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="მაგ: ნინო ბერიძე"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#FFFFFF] text-[#0D223A] focus:border-[#1259A3] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-[#0D223A] mb-1.5">
                ელფოსტა
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nino@example.ge"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm rounded-md border border-[#BCD2E8] bg-[#FFFFFF] text-[#0D223A] focus:border-[#1259A3] focus:outline-none"
              />
            </div>

            {error && (
              <p className="text-sm text-[#A33636] font-medium" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 min-h-[44px] text-sm font-semibold text-[#FFFFFF] bg-[#1259A3] hover:bg-[#0C4178] rounded-md transition-colors cursor-pointer"
            >
              შესვლა
            </button>
          </form>

          <div className="pt-4 border-t border-[#BCD2E8]">
            <button
              type="button"
              onClick={handleGuest}
              className="w-full py-2.5 px-4 min-h-[44px] text-sm font-medium text-[#0D223A] bg-[#DCE9F6]/60 hover:bg-[#DCE9F6] border border-[#BCD2E8] rounded-md transition-colors cursor-pointer"
            >
              გაგრძელება სტუმრის რეჟიმით
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
