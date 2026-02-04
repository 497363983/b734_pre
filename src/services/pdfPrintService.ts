import { PDFDocument, PDFPage, rgb, StandardFonts, PDFFont } from 'pdf-lib';

interface SlipDimensions {
    width: number;
    height: number;
    contentWidth: number;
    contentHeight: number;
    xOffset: number;
    yOffset: number;
}

export class PDFPrintService {
    private static readonly SLIP_DIMENSIONS: SlipDimensions = {
        // Slip dimensions in points (1 inch = 72 points)
        width: 8.447 * 72,  // 608.184 points
        height: 3.22 * 72,  // 231.84 points
        contentWidth: 7.033 * 72,  // 506.376 points
        contentHeight: 2.96 * 72,  // 213.12 points
        xOffset: 79 * (72 / 96),  // Convert from px to points (assuming 96 DPI)
        yOffset: 24 * (72 / 96),  // Convert from px to points
    };

    /**
     * Creates a PDF with lottery slip combinations
     */
    static async createLotterySlipPDF(combinations: number[][]): Promise<Uint8Array> {
        const pdfDoc = await PDFDocument.create();
        const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        
        // Process combinations in groups of 5 (one page per slip)
        for (let i = 0; i < combinations.length; i += 5) {
            const slipCombinations = combinations.slice(i, i + 5);
            const page = pdfDoc.addPage([
                this.SLIP_DIMENSIONS.width,
                this.SLIP_DIMENSIONS.height
            ]);
            
            await this.drawLotterySlip(page, slipCombinations, font);
        }

        return pdfDoc.save();
    }

    /**
     * Creates a calibration PDF for printer alignment
     */
    static async createCalibrationPDF(): Promise<Uint8Array> {
        const pdfDoc = await PDFDocument.create();
        const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        
        const page = pdfDoc.addPage([
            this.SLIP_DIMENSIONS.width,
            this.SLIP_DIMENSIONS.height
        ]);
        
        await this.drawCalibrationSlip(page, font);
        
        return pdfDoc.save();
    }

    /**
     * Draws a lottery slip with up to 5 combinations
     */
    private static async drawLotterySlip(
        page: PDFPage,
        combinations: number[][],
        font: PDFFont
    ): Promise<void> {
        const { xOffset, yOffset, contentHeight } = this.SLIP_DIMENSIONS;
        const ticketWidth = this.SLIP_DIMENSIONS.contentWidth / 5;
        const startY = this.SLIP_DIMENSIONS.height - yOffset - contentHeight;

        // Draw each ticket (up to 5)
        for (let ticketIndex = 0; ticketIndex < 5; ticketIndex++) {
            const x = xOffset + (ticketIndex * ticketWidth);
            const combination = combinations[ticketIndex];
            
            if (combination && combination.length >= 6) {
                // Draw white numbers (first 5)
                this.drawNumberGrid(
                    page,
                    x,
                    startY + contentHeight * 0.6,
                    ticketWidth * 0.9,
                    contentHeight * 0.35,
                    combination.slice(0, 5),
                    69, // max white numbers
                    10, // columns
                    font,
                    rgb(0, 0, 0), // black text
                    rgb(1, 1, 1)  // white background
                );
                
                // Draw red numbers (last number, but show grid of 26)
                this.drawNumberGrid(
                    page,
                    x,
                    startY + contentHeight * 0.05,
                    ticketWidth * 0.9,
                    contentHeight * 0.3,
                    combination.slice(5, 6),
                    26, // max red numbers
                    13, // columns
                    font,
                    rgb(1, 1, 1), // white text
                    rgb(0.8, 0.2, 0.2)  // red background
                );
            } else {
                // Draw empty grids for unused tickets
                this.drawNumberGrid(
                    page,
                    x,
                    startY + contentHeight * 0.6,
                    ticketWidth * 0.9,
                    contentHeight * 0.35,
                    [],
                    69,
                    10,
                    font,
                    rgb(0, 0, 0),
                    rgb(1, 1, 1)
                );
                
                this.drawNumberGrid(
                    page,
                    x,
                    startY + contentHeight * 0.05,
                    ticketWidth * 0.9,
                    contentHeight * 0.3,
                    [],
                    26,
                    13,
                    font,
                    rgb(1, 1, 1),
                    rgb(0.8, 0.2, 0.2)
                );
            }
        }
    }

    /**
     * Draws a calibration slip with all numbers marked
     */
    private static async drawCalibrationSlip(page: PDFPage, font: PDFFont): Promise<void> {
        const { xOffset, yOffset, contentHeight } = this.SLIP_DIMENSIONS;
        const ticketWidth = this.SLIP_DIMENSIONS.contentWidth / 5;
        const startY = this.SLIP_DIMENSIONS.height - yOffset - contentHeight;

        // Draw 5 tickets, each with all numbers filled
        for (let ticketIndex = 0; ticketIndex < 5; ticketIndex++) {
            const x = xOffset + (ticketIndex * ticketWidth);
            
            // All white numbers (1-69)
            const allWhites = Array.from({ length: 69 }, (_, i) => i + 1);
            this.drawNumberGrid(
                page,
                x,
                startY + contentHeight * 0.6,
                ticketWidth * 0.9,
                contentHeight * 0.35,
                allWhites,
                69,
                10,
                font,
                rgb(0, 0, 0),
                rgb(1, 1, 1)
            );
            
            // All red numbers (1-26)
            const allReds = Array.from({ length: 26 }, (_, i) => i + 1);
            this.drawNumberGrid(
                page,
                x,
                startY + contentHeight * 0.05,
                ticketWidth * 0.9,
                contentHeight * 0.3,
                allReds,
                26,
                13,
                font,
                rgb(1, 1, 1),
                rgb(0.8, 0.2, 0.2)
            );
        }
    }

    /**
     * Draws a number grid for lottery numbers
     */
    private static drawNumberGrid(
        page: PDFPage,
        x: number,
        y: number,
        width: number,
        height: number,
        selectedNumbers: number[],
        maxNumbers: number,
        columns: number,
        font: PDFFont,
        textColor: ReturnType<typeof rgb>,
        backgroundColor: ReturnType<typeof rgb>
    ): void {
        const rows = Math.ceil(maxNumbers / columns);
        const cellWidth = width / columns;
        const cellHeight = height / rows;
        const fontSize = Math.min(cellWidth * 0.3, cellHeight * 0.3, 8);

        for (let i = 1; i <= maxNumbers; i++) {
            const col = (i - 1) % columns;
            const row = Math.floor((i - 1) / columns);
            const cellX = x + (col * cellWidth);
            const cellY = y + height - ((row + 1) * cellHeight);
            
            const isSelected = selectedNumbers.includes(i);
            
            // Draw cell background
            page.drawRectangle({
                x: cellX,
                y: cellY,
                width: cellWidth,
                height: cellHeight,
                color: isSelected ? backgroundColor : rgb(1, 1, 1),
                borderColor: rgb(0, 0, 0),
                borderWidth: 0.5,
            });
            
            // Draw number
            if (isSelected) {
                page.drawText(i.toString(), {
                    x: cellX + cellWidth / 2 - (fontSize * i.toString().length / 4),
                    y: cellY + cellHeight / 2 - fontSize / 2,
                    size: fontSize,
                    font: font,
                    color: textColor,
                });
            }
        }
    }

    /**
     * Downloads a PDF file
     */
    static downloadPDF(pdfBytes: Uint8Array, filename: string = 'lottery-slip.pdf'): void {
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    }

    /**
     * Opens PDF in a new window for printing
     */
    static openPDFForPrint(pdfBytes: Uint8Array): void {
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        const printWindow = window.open(url, '_blank');
        if (printWindow) {
            printWindow.onload = () => {
                printWindow.print();
                // Clean up URL after printing
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            };
        }
    }
}
