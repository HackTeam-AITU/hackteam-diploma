import type { RoleCode } from '../data/types';
import styles from './Avatar.module.css';
import { pixelCells, toneFor } from './pixels';

interface AvatarProps {
  name: string;
  role?: RoleCode;
  size?: number;
}

export function Avatar({ name, role, size = 48 }: AvatarProps) {
  return (
    <svg className={`${styles.avatar} ${styles[toneFor(role)]}`} width={size} height={size} viewBox="-22 -22 160 160" aria-hidden="true">
      {pixelCells(name).map(({ x, y, filled }) => filled && <rect key={`${x}-${y}`} x={x} y={y} width="20" height="20" rx="6" />)}
    </svg>
  );
}

/** Avatar, name and one line of details. */
export function Person({ name, role, size, children }: AvatarProps & { children?: React.ReactNode }) {
  return (
    <div className={styles.person}>
      <Avatar name={name} role={role} size={size} />
      <div>
        <strong>{name}</strong>
        {children && <div className={styles.details}>{children}</div>}
      </div>
    </div>
  );
}
