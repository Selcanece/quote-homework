import React from "react";

type CardsProps = {
  children: React.ReactNode;
};

const Cards: React.FC<CardsProps> = ({ children }) => {
  return <div className="w-full h-full">{children}</div>;
};

export default Cards;


