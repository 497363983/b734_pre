'use client';

import React, { useRef } from "react";
import { CalibrationSlip } from "../../components/slip";

export default function PrintPage() {
    const contentRef = useRef<HTMLDivElement>(null);

    /**
     * slip width: 8.447in
     * slip height: 3.22in
     * content width: 7.033in
     * content height: 2.96in
     * 
     * Padding offsets: x=79px, y=24px
     */

    return (
        <div className='px-[79px] py-[24px]'>
            <CalibrationSlip ref={contentRef} />
        </div>
    );
};