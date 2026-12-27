import React from "react";

interface CmsErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface CmsErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates optional dynamic Convex queries so a missing backend function
 * on an undeployed environment never breaks rendering of fallback content.
 */
export class CmsErrorBoundary extends React.Component<
  CmsErrorBoundaryProps,
  CmsErrorBoundaryState
> {
  constructor(props: CmsErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): CmsErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}
