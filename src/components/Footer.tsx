
import React from "react";

export default function Footer() {
  return (
    <footer className="w-full py-4 bg-muted/30 border-t border-border mt-8">
      <div className="max-w-4xl mx-auto px-4 text-center text-sm text-muted-foreground">
        <p>Powered by AI. Results are probabilistic and not guaranteed to be 100% accurate.</p>
        <p className="mt-1">&copy; {new Date().getFullYear()} DeepFake Detective</p>
      </div>
    </footer>
  );
}