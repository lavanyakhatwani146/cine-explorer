import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

const MovieCardSkeleton = () => (
  <Card className="bg-gradient-card border-cinema-accent">
    <div className="shimmer">
      <div className="w-full h-[400px] bg-cinema-accent rounded-t-lg"></div>
    </div>
    <CardContent className="p-4">
      <div className="shimmer">
        <div className="h-5 bg-cinema-accent rounded mb-2"></div>
      </div>
      <div className="shimmer">
        <div className="h-3 bg-cinema-accent rounded mb-1"></div>
      </div>
      <div className="shimmer">
        <div className="h-3 bg-cinema-accent rounded mb-1 w-3/4"></div>
      </div>
      <div className="flex justify-between items-center mt-3">
        <div className="shimmer">
          <div className="h-4 w-12 bg-cinema-accent rounded"></div>
        </div>
        <div className="shimmer">
          <div className="h-4 w-16 bg-cinema-accent rounded"></div>
        </div>
      </div>
    </CardContent>
  </Card>
);

interface LoadingSkeletonProps {
  count?: number;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ count = 10 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {Array.from({ length: count }, (_, index) => (
        <MovieCardSkeleton key={index} />
      ))}
    </div>
  );
};

export default LoadingSkeleton;