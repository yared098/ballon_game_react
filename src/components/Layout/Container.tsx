import React from 'react';

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

export const Container: React.FC<ContainerProps> = ({ children, className = '' }) => {
  return (
    <div className={`glass p-4 md:p-6 lg:p-8 ${className}`}>
      {children}
    </div>
  );
};