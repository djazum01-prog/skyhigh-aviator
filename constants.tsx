
import React from 'react';

export const INITIAL_BALANCE = 1000;
export const HOUSE_EDGE = 0.03; // 3% instant crash risk at 1.00x

export const PlaneIcon = () => (
  <svg width="60" height="30" viewBox="0 0 60 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M55 15L45 5H30L35 15L30 25H45L55 15Z" fill="#ef4444" stroke="#ffffff" strokeWidth="2"/>
    <path d="M5 15H45" stroke="#ffffff" strokeWidth="3" strokeLinecap="round"/>
    <path d="M15 15L25 5M15 15L25 25" stroke="#ffffff" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);
