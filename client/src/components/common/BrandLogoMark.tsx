import React, { useId } from 'react';

interface BrandLogoMarkProps {
  className?: string;
}

/**
 * Biểu tượng nhận diện HUST-Food: Chảo rán & Xẻng xào có rãnh bắt chéo.
 */
export const BrandLogoMark: React.FC<BrandLogoMarkProps> = ({
  className = 'w-6 h-6 text-white',
}) => {
  const uid = useId().replace(/:/g, '');
  const panMaskId = `hf-pan-mask-${uid}`;
  const spatulaMaskId = `hf-spatula-mask-${uid}`;

  const spatulaBodyPath =
    'M 16.8 6.8 L 31.2 6.8 Q 33.0 6.8 32.8 8.6 L 31.3 19.2 Q 31.1 20.8 29.4 21.6 L 26.3 23.0 L 26.8 40.2 A 2.8 2.8 0 1 1 21.2 40.2 L 21.7 23.0 L 18.6 21.6 Q 16.9 20.8 16.7 19.2 L 15.2 8.6 Q 15.0 6.8 16.8 6.8 Z';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        {/* Mask cho chảo: khoét lỗ treo cán và tạo rãnh tách lớp với xẻng nằm trên */}
        <mask id={panMaskId}>
          <rect width="48" height="48" fill="white" />
          <g transform="rotate(-45 24 27)">
            <circle cx="24" cy="40.5" r="1.45" fill="black" />
          </g>
          <g transform="rotate(45 24 27)">
            <path
              d={spatulaBodyPath}
              fill="black"
              stroke="black"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </g>
        </mask>

        {/* Mask cho xẻng: khoét 3 khe rãnh trên lưỡi xẻng và lỗ treo ở cuối cán */}
        <mask id={spatulaMaskId}>
          <rect width="48" height="48" fill="white" />
          <rect x="18.1" y="9.4" width="1.9" height="9.2" rx="0.95" fill="black" />
          <rect x="23.05" y="9.4" width="1.9" height="9.2" rx="0.95" fill="black" />
          <rect x="28.0" y="9.4" width="1.9" height="9.2" rx="0.95" fill="black" />
          <circle cx="24" cy="40.3" r="1.45" fill="black" />
        </mask>
      </defs>

      <g transform="translate(-0.8 0.5)">
        {/* Lớp dưới: Chảo rán xoay chéo góc trên-trái xuống dưới-phải */}
        <g mask={`url(#${panMaskId})`}>
          <g transform="rotate(-45 24 27)">
            <circle
              cx="24"
              cy="15.2"
              r="8.1"
              fill="currentColor"
              fillOpacity="0.26"
            />
            <circle
              cx="24"
              cy="15.2"
              r="9.3"
              stroke="currentColor"
              strokeWidth="2.7"
            />
            <path
              d="M 18.6 12.6 A 6.0 6.0 0 0 1 25.0 9.6"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeOpacity="0.68"
            />
            <path
              d="M 21.8 24.4 L 26.2 24.4 L 26.8 40.4 A 2.8 2.8 0 1 1 21.2 40.4 Z"
              fill="currentColor"
            />
          </g>
        </g>

        {/* Lớp trên: Xẻng xào có rãnh xoay chéo góc trên-phải xuống dưới-trái */}
        <g transform="rotate(45 24 27)" mask={`url(#${spatulaMaskId})`}>
          <path d={spatulaBodyPath} fill="currentColor" />
        </g>
      </g>
    </svg>
  );
};
