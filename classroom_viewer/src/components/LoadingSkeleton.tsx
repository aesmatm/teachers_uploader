import React from 'react';
import './LoadingSkeleton.css';

interface LoadingSkeletonProps {
  type?: 'card' | 'list' | 'text' | 'circle';
  count?: number;
  className?: string;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ 
  type = 'card', 
  count = 1,
  className = '' 
}) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <div className={`skeleton skeleton-card ${className}`}>
            <div className="skeleton-header" />
            <div className="skeleton-body">
              <div className="skeleton-line" />
              <div className="skeleton-line short" />
            </div>
          </div>
        );
      case 'list':
        return (
          <div className={`skeleton skeleton-list ${className}`}>
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        );
      case 'text':
        return (
          <div className={`skeleton skeleton-text ${className}`}>
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        );
      case 'circle':
        return (
          <div className={`skeleton skeleton-circle ${className}`} />
        );
      default:
        return null;
    }
  };

  if (count > 1) {
    return (
      <>
        {Array.from({ length: count }).map((_, index) => (
          <React.Fragment key={index}>
            {renderSkeleton()}
          </React.Fragment>
        ))}
      </>
    );
  }

  return renderSkeleton();
};

export default LoadingSkeleton;

