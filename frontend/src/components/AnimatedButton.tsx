import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface AnimatedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  pulse?: boolean;
  glow?: boolean;
  magnetic?: boolean;
}

const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  fullWidth = false,
  pulse = false,
  glow = false,
  magnetic = true,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const ref = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Magnetic effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springConfig = { damping: 15, stiffness: 150 };
  const xSpring = useSpring(x, springConfig);
  const ySpring = useSpring(y, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!magnetic || disabled || isLoading || !ref.current) return;
    
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;
    
    x.set(distanceX * 0.15);
    y.set(distanceY * 0.15);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const baseClasses = 'relative font-semibold rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden';
  
  const variantClasses = {
    primary: 'bg-gradient-to-r from-school-orange to-orange-600 hover:from-orange-600 hover:to-school-orange text-white shadow-lg hover:shadow-xl focus:ring-school-orange',
    secondary: 'bg-gradient-to-r from-school-green to-school-green/80 hover:from-school-green/90 hover:to-school-green text-white shadow-md hover:shadow-lg focus:ring-school-green',
    danger: 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-500 text-white shadow-md hover:shadow-lg focus:ring-red-500',
    success: 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-500 text-white shadow-md hover:shadow-lg focus:ring-green-500',
    outline: 'bg-transparent border-2 border-school-green text-school-green hover:bg-school-green hover:text-white shadow-sm hover:shadow-md focus:ring-school-green',
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-6 py-3.5 text-lg',
  };

  const glowColor = variant === 'primary' 
    ? 'rgba(255, 138, 0, 0.6)' 
    : variant === 'secondary'
    ? 'rgba(31, 111, 84, 0.5)'
    : 'rgba(255, 255, 255, 0.3)';

  const buttonVariants = {
    hover: {
      scale: disabled || isLoading ? 1 : 1.05,
      y: disabled || isLoading ? 0 : -3,
      boxShadow: disabled || isLoading ? undefined : `0 10px 30px -5px ${glowColor}`,
    },
    tap: {
      scale: disabled || isLoading ? 1 : 0.95,
    },
  };

  // Extract animation and drag-related props that conflict with framer-motion
  const { 
    onAnimationStart, 
    onAnimationEnd, 
    onDragStart, 
    onDrag, 
    onDragEnd,
    ...motionProps 
  } = props;
  void onAnimationStart;
  void onAnimationEnd;
  void onDragStart;
  void onDrag;
  void onDragEnd;

  return (
    <motion.button
      {...motionProps}
      ref={ref}
      disabled={disabled || isLoading}
      variants={buttonVariants}
      whileHover="hover"
      whileTap="tap"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      style={{
        x: magnetic ? xSpring : undefined,
        y: magnetic ? ySpring : undefined,
        fontFamily: isArabic ? 'Cairo, sans-serif' : undefined,
      }}
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${pulse ? 'animate-pulse' : ''}
        ${glow ? 'button-glow' : ''}
        ${isArabic ? 'font-cairo' : ''}
        ${className}
      `}
    >
      {/* Animated background gradient */}
      {isHovered && !disabled && !isLoading && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          initial={{ x: '-100%', rotate: -45 }}
          animate={{ x: '200%' }}
          transition={{ duration: 0.8, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1 }}
        />
      )}

      {/* Shimmer effect on hover */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
        initial={{ x: '-100%' }}
        animate={isHovered && !disabled && !isLoading ? { x: '100%' } : { x: '-100%' }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
      />

      {/* Glow effect */}
      {glow && !disabled && !isLoading && (
        <motion.div
          className="absolute inset-0 rounded-lg opacity-50"
          style={{
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
            filter: 'blur(10px)',
          }}
          animate={{
            opacity: [0.3, 0.6, 0.3],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Content */}
      <span className="relative z-10 flex items-center justify-center gap-2">
        {isLoading ? (
          <>
            <motion.svg
              className="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </motion.svg>
            <span>{children}</span>
          </>
        ) : (
          <>
            {icon && (
              <motion.span
                className="flex-shrink-0"
                animate={isHovered && !disabled ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
                transition={{ duration: 0.5 }}
              >
                {icon}
              </motion.span>
            )}
            <span>{children}</span>
          </>
        )}
      </span>

      {/* Enhanced ripple effect on click */}
      {!disabled && !isLoading && (
        <motion.span
          className="absolute rounded-lg bg-white/40"
          initial={{ scale: 0, opacity: 0.8, x: '50%', y: '50%', width: 0, height: 0 }}
          whileTap={{
            scale: 4,
            opacity: 0,
            width: '100%',
            height: '100%',
            x: 0,
            y: 0,
          }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      )}

      {/* Pulse effect overlay */}
      {pulse && !disabled && !isLoading && (
        <motion.div
          className="absolute inset-0 rounded-lg border-2 border-white/50"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </motion.button>
  );
};

export default AnimatedButton;


