import { generateURL } from "@/functions/url";
import { Button } from "@mantine/core";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { memo } from "react";

/**
 * New memoized component for the navigation section.
 */
const NavigationSection = memo(function NavigationSection({
    page,
    whiteNumbers,
    redNumbers,
    requiredWhites,
    pattern,
    router,
    slips,
}: {
    page: string | null;
    whiteNumbers: number[];
    redNumbers: number[];
    requiredWhites: number[];
    pattern: boolean[];
    router: ReturnType<typeof useRouter>;
    slips: number;
}) {
    return page ? (
        <div className="grid grid-cols-3 w-full p-8">
            <div className="flex items-center justify-center">
                {parseInt(page) > 1 && (
                    <Button
                        variant="outline"
                        size="lg"
                        color="rgba(0, 0, 0, 1)"
                        className="bg-gray-800 text-white px-8 py-4 text-lg hover:bg-gray-700 transition-colors"
                        onClick={() => {
                            router.push('slips' + generateURL(
                                whiteNumbers,
                                redNumbers,
                                requiredWhites,
                                pattern
                            // @ts-expect-error 'shallow' does not exist in type 'NavigateOptions'
                            ) + '&page=' + (parseInt(page!) - 1), { shallow: true });
                        }}
                    >
                        Previous Slip
                    </Button>
                )}
            </div>
            <div className="flex items-center justify-center">
                <div className="flex flex-col items-center justify-center">
                    <p>Slips remaining:</p>
                    <p className="text-2xl font-bold">{slips - parseInt(page)}</p>
                </div>
            </div>
            <div className="flex items-center justify-center">
                {parseInt(page) < slips && (
                    <Button
                        variant="outline"
                        size="lg"
                        color="rgba(0, 0, 0, 1)"
                        className="bg-gray-800 text-white px-8 py-4 text-lg hover:bg-gray-700 transition-colors"
                        onClick={() => {
                            router.push('slips' + generateURL(
                                whiteNumbers,
                                redNumbers,
                                requiredWhites,
                                pattern
                            // @ts-expect-error 'shallow' does not exist in type 'NavigateOptions'
                            ) + '&page=' + (parseInt(page!) + 1), { shallow: true });
                        }}
                    >
                        Next Slip
                    </Button>
                )}
            </div>
        </div>
    ) : (
        <div className="grid grid-cols-3 w-full p-8">
            <div className="flex items-center justify-center">
                <Link href={"pick" + generateURL(whiteNumbers, redNumbers, requiredWhites)}>
                    <Button
                        variant="outline"
                        size="lg"
                        color="rgba(0, 0, 0, 1)"
                        className="bg-gray-800 text-white px-8 py-4 text-lg hover:bg-gray-700 transition-colors"
                    >
                        Re-pick Numbers
                    </Button>
                </Link>
            </div>
            <div className="flex items-center justify-center">
                <div className="flex flex-col items-center justify-center">
                    <p>Powerball slips required:</p>
                    <p className="text-2xl font-bold">{slips}</p>
                </div>
            </div>
            <div className="flex items-center justify-center">
                <Button
                    variant="filled"
                    size="lg"
                    color="rgba(250, 77, 88, 1)"
                    className="bg-gray-800 text-white px-8 py-4 text-lg hover:bg-gray-700 transition-colors"
                    onClick={() => {
                        router.push('slips' + generateURL(
                            whiteNumbers,
                            redNumbers,
                            requiredWhites,
                            pattern
                        // @ts-expect-error 'shallow' does not exist in type 'NavigateOptions'
                        ) + '&page=1', { shallow: true });
                    }}
                >
                    Start Drawing {" >"}
                </Button>
            </div>
        </div>
    );
});

export default NavigationSection;