'use client'

import Slip, { CalibrationSlip } from "@/components/slip";
import AlertComponent from "@/components/alert";
import HeaderComponent from "@/components/header";
import PrintSection from "@/components/print";
import NavigationSection from "@/components/navigation";
import { generateURL } from "@/functions/url";
import { PDFPrintService } from "@/services/pdfPrintService";
import { Button } from "@mantine/core";
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useMemo, Suspense } from "react";

/**
 * New component for displaying the slip.
 * Not memoized due to ref, but receives memoized props.
 */
function SlipDisplay({
    page,
    combos,
    currentTicket,
    contentRef,
}: {
    page: string | null;
    combos: number[][];
    currentTicket: number;
    contentRef: React.RefObject<HTMLDivElement>;
}) {
    return page ? (
        <div className="flex items-center justify-center h-[431px] p-8">
            <Slip combinations={combos.slice(currentTicket - 1, currentTicket + 4)} ref={contentRef} />
        </div>
    ) : (
        <div className="flex items-center justify-center h-[431px] p-8">
            <CalibrationSlip ref={contentRef} />
        </div>
    );
}

/**
 * get url
 * if empty, show message and button to /pick
 * else should look like
 * ?whites=1,2,3,4,5&reds=1
 * start at calibration
 * ?page=x
 * @returns 
 */
function SlipPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const contentRef = useRef<HTMLDivElement>(null);
    const [newAlert, setNewAlert] = useState('');

    useEffect(() => {
        if (newAlert === '') return;
        const timer = setTimeout(() => {
            setNewAlert('');
        }, 10000);
        return () => clearTimeout(timer);
    }, [newAlert])

    const handlePrint = async (combinations?: number[][]) => {
        try {
            let pdfBytes: Uint8Array;
            
            if (combinations && combinations.length > 0) {
                // Print actual lottery combinations
                pdfBytes = await PDFPrintService.createLotterySlipPDF(combinations);
                PDFPrintService.openPDFForPrint(pdfBytes);
            } else {
                // Print calibration slip
                pdfBytes = await PDFPrintService.createCalibrationPDF();
                PDFPrintService.openPDFForPrint(pdfBytes);
            }
        } catch (error) {
            console.error('Print failed:', error);
            setNewAlert('Print failed. Please try again.');
        }
    };

    // Memoized parsing of whiteNumbers and redNumbers to avoid re-parsing on every render
    const whiteNumbers = useMemo(() => searchParams.get('whites')?.split(',').map(n => parseInt(n)) ?? [], [searchParams]);
    const redNumbers = useMemo(() => searchParams.get('reds')?.split(',').map(n => parseInt(n)) ?? [], [searchParams]);
    const requiredWhites = useMemo(() => searchParams.get('required')?.split(',').map(n => parseInt(n)) ?? [], [searchParams]);
    
    const pattern = useMemo(() => {
        const pattern_str = searchParams.get('pattern');
        return pattern_str ? pattern_str.split(',').map(n => n === '1') : [];
    }, [searchParams]);
    
    const page = searchParams.get('page');

    // Memoized computation for combos to prevent re-running expensive nested loops
    const combos = useMemo(() => {
        const result: number[][] = [];
        for (let f = 0; f < redNumbers.length; f++) {
            let a = 0;
            while (a < whiteNumbers.length - 4) {
                let b = a + 1;
                while (b < whiteNumbers.length - 3) {
                    let c = b + 1;
                    while (c < whiteNumbers.length - 2) {
                        let d = c + 1;
                        while (d < whiteNumbers.length - 1) {
                            let e = d + 1;
                            while (e < whiteNumbers.length) {
                                // New: Check if the combination includes all required whites
                                const selectedWhites = [whiteNumbers[a], whiteNumbers[b], whiteNumbers[c], whiteNumbers[d], whiteNumbers[e]];
                                const includesAllRequired = requiredWhites.every(req => selectedWhites.includes(req));
                                if (includesAllRequired) {
                                    result.push([whiteNumbers[a], whiteNumbers[b], whiteNumbers[c], whiteNumbers[d], whiteNumbers[e], redNumbers[f]]);
                                }
                                e++;
                            }
                            d++;
                        }
                        c++;
                    }
                    b++;
                }
                a++;
            }
        }
        if (pattern.length > 0) {
            const filtered: number[][] = [];
            for (let i = 0; i < result.length; i++) {
                if (pattern[i % pattern.length]) {
                    filtered.push(result[i]);
                }
            }
            return filtered;
        }
        return result;
    }, [whiteNumbers, redNumbers, requiredWhites, pattern]);  // Only recompute if whiteNumbers or redNumbers change

    // Memoized derived values using the combinations function
    const tickets = combos.length;
    const slips = Math.ceil(tickets / 5);
    const costToPlay = tickets * 2;

    const currentTicket = page !== null ? (parseInt(page) - 1) * 5 + 1 : 0;

    // Early return if numbers are invalid (unchanged)
    if (whiteNumbers.length === 0 || redNumbers.length === 0) {  // Simplified check using memoized values
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-8">
                <p>Something went wrong. Pick your numbers again.</p>
                <Link href={"pick" + generateURL(whiteNumbers, redNumbers, requiredWhites)}>
                    <Button
                        variant="outline"
                        size="lg"
                        color="rgba(0, 0, 0, 1)"
                        className="bg-gray-800 text-white px-8 py-4 text-lg hover:bg-gray-700 transition-colors"
                    >
                        Pick Numbers
                    </Button>
                </Link>
            </div>
        );
    }

    // Render using new components
    return (
        <div className="flex flex-col items-center justify-start min-h-screen">
            <AlertComponent newAlert={newAlert} setNewAlert={setNewAlert} />
            <HeaderComponent
                page={page}
                whiteNumbers={whiteNumbers}
                redNumbers={redNumbers}
                requiredWhites={requiredWhites}
                pattern={pattern}
                router={router}
                tickets={tickets}
                currentTicket={currentTicket}
                costToPlay={costToPlay}
            />
            <SlipDisplay page={page} combos={combos} currentTicket={currentTicket} contentRef={contentRef} />
            <PrintSection 
                page={page} 
                onPrint={handlePrint} 
                combinations={page ? combos.slice(currentTicket - 1, currentTicket + 4) : undefined}
            />
            <NavigationSection
                page={page}
                whiteNumbers={whiteNumbers}
                redNumbers={redNumbers}
                requiredWhites={requiredWhites}
                pattern={pattern}
                router={router}
                slips={slips}
            />
        </div>
    );
}

export default function SlipPageWrapper() {
    return (
        <Suspense>
            <SlipPage />
        </Suspense>
    )
}