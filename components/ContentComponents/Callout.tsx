'use client';

import React from 'react';
import styles from './Callout.module.css';

export interface CalloutProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actionSlot?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const Callout: React.FC<CalloutProps> = ({
  title,
  description,
  actionSlot,
  children,
  className,
  style,
  ...restProps
}) => {
  return (
    <div className={`${styles.callout} ${className ?? ''}`} style={style} {...restProps}>
      <div className={styles.calloutContent}>
        {title && (
          typeof title === 'string' ? (
            <h4 className={styles.calloutTitle}>{title}</h4>
          ) : (
            title
          )
        )}
        {description && (
          typeof description === 'string' ? (
            <p className={styles.calloutDescription}>{description}</p>
          ) : (
            description
          )
        )}
        {children}
      </div>
      {actionSlot && <div className={styles.calloutAction}>{actionSlot}</div>}
    </div>
  );
};

export default Callout;
