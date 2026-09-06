"use client";

import React, { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, useAnimationFrame, animate } from 'framer-motion';
import UiButton from "@/components/UI/UiButton";
import Icon from "@/components/UI/Icon";
import { Skill } from "@/types/skills";
import styles from "./SkillsMarquee.module.css";

interface SkillsMarqueeProps {
  skills: Skill[];
  speed?: number; // duration in seconds for one full 50% loop cycle
}

export default function SkillsMarquee({ skills, speed = 30 }: SkillsMarqueeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const x = useMotionValue(0);
  const speedMultiplier = useMotionValue(1);

  // Duplicate the skills array 4 times to ensure seamless infinite looping on any screen size
  const marqueeItems = React.useMemo(() => {
    if (!skills || skills.length === 0) return [];
    return [...skills, ...skills, ...skills, ...skills];
  }, [skills]);

  // Calculate speed in percentage per second (since track loops every -50%)
  const percentPerSecond = 50 / (speed > 0 ? speed : 30);

  // Continuous frame loop: position integration (dx = speed * dt) eliminates timeline jumps
  useAnimationFrame((_, delta) => {
    if (marqueeItems.length === 0) return;

    const deltaSeconds = delta / 1000;
    const currentMultiplier = speedMultiplier.get();

    if (currentMultiplier <= 0.0001) return;

    let nextX = x.get() - percentPerSecond * currentMultiplier * deltaSeconds;

    // Wrap around seamlessly at -50%
    if (nextX <= -50) {
      nextX += 50;
    }

    x.set(nextX);
  });

  // Smoothly animate the speed multiplier (1 -> 0 on hover, 0 -> 1 on leave)
  useEffect(() => {
    const targetMultiplier = isHovered ? 0 : 1;

    const controls = animate(speedMultiplier, targetMultiplier, {
      duration: 0.8,
      ease: [0.25, 0.1, 0.25, 1.0], // smooth cubic-bezier curve for natural deceleration & acceleration
    });

    return () => controls.stop();
  }, [isHovered, speedMultiplier]);

  const xTransform = useTransform(x, (val) => `${val}%`);

  if (marqueeItems.length === 0) return null;

  return (
    <div
      className={styles.marqueeContainer}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div style={{ x: xTransform }} className={styles.marqueeTrack}>
        {marqueeItems.map((skill, index) => (
          <div key={`${skill.name}-${index}`} className={styles.marqueeItem}>
            <UiButton
              label={skill.name}
              linkTo={skill.link}
              iconStart={true}
              iconSlot={
                <Icon
                  iconName={skill.iconName}
                  size={20}
                  stroke={1.5}
                  color="var(--plasmic-token-basic-black, #000000)"
                  style={{ marginRight: "8px" }}
                />
              }
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
