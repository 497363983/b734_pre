import { Button } from "@mantine/core";
import { memo } from "react";

/**
 * New memoized component for the print section.
 */
const PrintSection = memo(function PrintSection({
    page,
    onPrint,
    combinations = [],
}: {
    page: string | null;
    onPrint: (combinations?: number[][]) => void;
    combinations?: number[][];
}) {
    return page ? (
        <div className="flex items-center justify-center">
            <Button
                variant="outline"
                size="lg"
                color="rgba(250, 77, 88, 1)"
                className="bg-gray-800 text-white px-8 py-4 text-lg hover:bg-gray-700 transition-colors"
                onClick={() => onPrint(combinations)}
            >
                Print Ticket Slip
            </Button>
        </div>
    ) : (
        <div className="flex flex-col items-center justify-center">
            <Button
                variant="outline"
                size="lg"
                color="rgba(250, 77, 88, 1)"
                className="bg-gray-800 text-white px-8 py-4 text-lg hover:bg-gray-700 transition-colors"
                onClick={() => onPrint()}
            >
                Print Test Slip
            </Button>
            <p className="text-primary font-bold">This is just for calibration. The program will print a slip with each block filled in as shown above.</p>
        </div>
    );
});

export default PrintSection;