import React from 'react';
import { Mail, Phone } from 'lucide-react';
import Image from 'next/image';
import type { SizedImage } from '@/lib/media';

interface TeamCardProps {
  name: string;
  title: string;
  description: string;
  /** The full-size portrait with its dimensions and focal point. */
  image: SizedImage | null;
  tag: string;
  socials?: {
    phone?: string | null;
    email?: string | null;
  } | null;
}

/** Width of the frame as a fraction of its height (3:5). */
const FRAME_RATIO = 3 / 5;

/**
 * `sizes` for a photo cropped to fill the frame. A photo wider than the frame
 * is scaled to the frame's height, so it is drawn wider than the card — a
 * landscape shot about 2.5× as wide. Telling the browser that width makes it
 * download a file big enough to stay sharp after the crop, instead of one
 * sized to the card and then enlarged.
 */
const coverSizes = ({ width, height }: SizedImage) => {
  const factor = Math.max(1, width / height / FRAME_RATIO);
  const px = (n: number) => `${Math.ceil(n * factor)}px`;
  const vw = (n: number) => `${Math.ceil(n * factor)}vw`;
  return `(min-width: 1280px) ${px(400)}, (min-width: 1024px) ${vw(33)}, (min-width: 640px) ${vw(50)}, ${vw(100)}`;
};

/**
 * Turns the focal point (where the subject is, as a % of the photo) into the
 * CSS object-position that puts that spot in the middle of the frame. The two
 * are not the same: object-position 30% lines the photo's 30% point up with the
 * frame's 30% point, so a face at 30% would still sit off to one side.
 */
const focusPosition = ({ width, height, focalX, focalY }: SizedImage) => {
  const ratio = width / height;
  // Share of the photo's width (or height) that fits in the frame.
  const visibleX = Math.min(1, FRAME_RATIO / ratio);
  const visibleY = Math.min(1, ratio / FRAME_RATIO);
  const axis = (focal: number | null | undefined, visible: number) => {
    if (visible >= 1) return 50;
    const f = (focal ?? 50) / 100;
    return Math.round(Math.min(1, Math.max(0, (f - visible / 2) / (1 - visible))) * 100);
  };
  return `${axis(focalX, visibleX)}% ${axis(focalY, visibleY)}%`;
};

export const TeamCard: React.FC<TeamCardProps> = ({
  name,
  title,
  description,
  image,
  tag,
  socials,
}) => {
  const phone = socials?.phone?.trim();
  const email = socials?.email?.trim();

  return (
    <div className="group flex flex-col border border-outline-variant hover:border-primary hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-md mt-6">
      {/* Every card uses the same tall 3:5 frame, so the photos line up at one
          height and take up most of the card. Photos that are a different
          shape are cropped to fill it, anchored on the focal point set on the
          image in the admin panel (Media → the photo → focal point). */}
      <div className="relative aspect-[3/5] overflow-hidden bg-surface-container">
        {image && (
          <Image
            src={image.src}
            alt={name}
            fill
            sizes={coverSizes(image)}
            className="object-cover"
            style={{ objectPosition: focusPosition(image) }}
          />
        )}
      </div>
      <div className="p-6 flex-grow flex flex-col justify-between">
        <div>
          <span className="font-label-caps text-label-caps text-secondary font-semibold">
            {title}
          </span>
          <h4 className="font-headline-md text-headline-md text-primary mt-1 mb-3 font-bold">
            {name}
          </h4>
          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed mb-4">
            {description}
          </p>
        </div>
        <div className="space-y-4">
          {(phone || email) && (
            <div className="space-y-1.5">
              {phone && (
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>{phone}</span>
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{email}</span>
                </a>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 pt-2">
            <span className="bg-primary-container text-on-primary-container text-[10px] px-2 py-0.5 font-label-caps font-semibold tracking-wider rounded-sm">
              {tag}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
