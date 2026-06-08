import React from 'react';
export function Loading() { return <div className="card text-slate-500">Loading...</div>; }
export function Empty({ message = 'No records found.' }) { return <div className="card text-slate-500">{message}</div>; }
export function ErrorBox({ message }) { return message ? <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{message}</div> : null; }
export function SuccessBox({ message }) { return message ? <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{message}</div> : null; }
