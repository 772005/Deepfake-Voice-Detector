
import React from "react";

export default function Header() {
  return (
    <header className="w-full py-6 bg-primary/10 border-b border-border mb-8">
      <div className="max-w-4xl mx-auto px-4 flex flex-col items-center">
        <h1 className="text-5xl font-extrabold tracking-tight text-primary font-headline text-center">
          DeepFake Detective
        </h1>
        <p className="text-muted-foreground mt-2 text-lg text-center">
          Is the voice real or a digital fake? Let's find out.
        </p>
      </div>
    </header>
  );
}