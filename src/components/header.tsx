import { generateURL } from "@/functions/url";
import { Button } from "@mantine/core";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { memo } from "react";

const dollar = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
});

/**
 * New memoized component for the header.
 * Renders differently based on page for better separation.
 */
const HeaderComponent = memo(function HeaderComponent({
    page,
    whiteNumbers,
    redNumbers,
    requiredWhites,
    pattern,
    router,
    tickets,
    currentTicket,
    costToPlay,
}: {
    page: string | null;
    whiteNumbers: number[];
    redNumbers: number[];
    requiredWhites: number[];
    pattern: boolean[];
    router: ReturnType<typeof useRouter>;
    tickets: number;
    currentTicket: number;
    costToPlay: number;
}) {
    return page ? (
        <div className="sticky top-0 z-10 grid grid-cols-3 w-full h-[120px] bg-white border-b-2 border-black">
            <div className="flex flex-col items-center justify-center gap-2">
                <Link href={"pick" + generateURL(whiteNumbers, redNumbers, requiredWhites, pattern)}>
                    <Button
                        variant="outline"
                        size="md"
                        color="rgba(0, 0, 0, 1)"
                        className="bg-gray-800 text-white px-8 py-4 text-lg hover:bg-gray-700 transition-colors"
                    >
                        Re-pick Numbers
                    </Button>
                </Link>
                <Button
                    variant="outline"
                    size="md"
                    color="rgba(250, 77, 88, 1)"
                    className="bg-gray-800 text-white px-8 py-4 text-lg hover:bg-gray-700 transition-colors"
                    onClick={() => {
                        // @ts-expect-error 'shallow' does not exist in type 'NavigateOptions'
                        router.push('slips' + generateURL(whiteNumbers, redNumbers, requiredWhites, pattern), { shallow: true });
                    }}
                >
                    Calibrate Printer
                </Button>
            </div>
            <div className="flex items-center justify-center">
                <div className="flex flex-col items-center justify-center">
                    <p>Showing tickets:</p>
                    <p className="text-2xl font-bold">{currentTicket}-{Math.min(currentTicket + 4, tickets)} / {tickets}</p>
                </div>
            </div>
            <div className="flex items-center justify-center">
                <div className="flex flex-col items-center justify-center">
                    <p className="text-primary">Cost to play:</p>
                    <p className="text-2xl font-bold text-primary">{dollar.format(costToPlay)}</p>
                </div>
            </div>
        </div>
    ) : (
        <div className="sticky top-0 z-10 flex flex-row items-center justify-center w-full h-[80px] bg-white border-b-2 border-black p-8">
            <p className="text-4xl font-bold">Calibrate Printer</p>
        </div>
    );
});

export default HeaderComponent;