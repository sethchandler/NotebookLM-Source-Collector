
import React from 'react';

const NotebookIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v11.494m-5.495-2.025l10.99-6.344M4.755 8.775l14.49 8.368-7.245 4.183-14.49-8.368 7.245-4.183zM19.245 8.775L4.755 17.143" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
);

export const Header: React.FC = () => {
    return (
        <header className="bg-slate-800 shadow-md w-full">
            <div className="container mx-auto px-4 md:px-8 py-4 flex items-center gap-4">
                 <div className="bg-blue-600 p-2 rounded-lg">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                     <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                     <path strokeLinecap="round" strokeLinejoin="round" d="M13 10H7" />
                     <path strokeLinecap="round" strokeLinejoin="round" d="M10 13V7" />
                   </svg>
                 </div>
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white">NotebookLM Source Collector</h1>
                    <p className="text-slate-300">Find, curate, and export web sources for your research.</p>
                </div>
            </div>
        </header>
    );
};
