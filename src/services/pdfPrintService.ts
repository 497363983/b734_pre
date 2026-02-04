import { PDFDocument, PDFPage, rgb } from 'pdf-lib';

const PT_PER_PX = 72 / 96;
const VIRTUAL_SCALE = 0.5;

const SLIP_TICKETS = 5;
const GRID_COLUMNS = 10;

const TICKET_WIDTH_PX = 356;
const TICKET_HEIGHT_PX = 734;
const TICKET_PADDING_PX = 4;

const WHITE_SECTION_HEIGHT_PX = 490;
const HEADER_HEIGHT_PX = 50;
const RED_SECTION_HEIGHT_PX = TICKET_HEIGHT_PX - WHITE_SECTION_HEIGHT_PX;

const SLIP_WIDTH_PX = TICKET_WIDTH_PX * SLIP_TICKETS * VIRTUAL_SCALE;
const SLIP_HEIGHT_PX = TICKET_HEIGHT_PX * VIRTUAL_SCALE;

const MARK_WIDTH_PX = 24;
const MARK_HEIGHT_PX = 43;

function pxToPt(px: number): number {
    return px * PT_PER_PX;
}

export class PDFPrintService {
    static async createLotterySlipPDF(combinations: number[][]): Promise<Uint8Array> {
        const pdfDoc = await PDFDocument.create();

        for (let i = 0; i < combinations.length; i += SLIP_TICKETS) {
            const slipCombinations = combinations.slice(i, i + SLIP_TICKETS);
            const page = pdfDoc.addPage([
                pxToPt(SLIP_WIDTH_PX),
                pxToPt(SLIP_HEIGHT_PX),
            ]);

            this.drawSlip(page, slipCombinations);
        }

        return pdfDoc.save();
    }

    static async createCalibrationPDF(): Promise<Uint8Array> {
        const pdfDoc = await PDFDocument.create();

        const page = pdfDoc.addPage([
            pxToPt(SLIP_WIDTH_PX),
            pxToPt(SLIP_HEIGHT_PX),
        ]);

        const allWhites = Array.from({ length: 69 }, (_, i) => i + 1);
        const allReds = Array.from({ length: 26 }, (_, i) => i + 1);

        for (let ticketIndex = 0; ticketIndex < SLIP_TICKETS; ticketIndex++) {
            this.drawTicketMarks(page, ticketIndex, allWhites, allReds);
        }

        return pdfDoc.save();
    }

    private static drawSlip(page: PDFPage, combinations: number[][]): void {
        for (let ticketIndex = 0; ticketIndex < SLIP_TICKETS; ticketIndex++) {
            const combination = combinations[ticketIndex];
            const whites = combination?.slice(0, 5) ?? [];
            const reds = combination?.slice(5) ?? [];

            this.drawTicketMarks(page, ticketIndex, whites, reds);
        }
    }

    private static drawTicketMarks(
        page: PDFPage,
        ticketIndex: number,
        selectedWhites: number[],
        selectedReds: number[]
    ): void {
        const ticketBaseX = ticketIndex * TICKET_WIDTH_PX;
        const innerX = ticketBaseX + TICKET_PADDING_PX;
        const innerWidth = TICKET_WIDTH_PX - 2 * TICKET_PADDING_PX;

        const whiteGridX = innerX;
        const whiteGridY = TICKET_PADDING_PX + HEADER_HEIGHT_PX;
        const whiteGridWidth = innerWidth;
        const whiteGridHeight = WHITE_SECTION_HEIGHT_PX - HEADER_HEIGHT_PX;

        const redGridX = innerX;
        const redGridY = TICKET_PADDING_PX + WHITE_SECTION_HEIGHT_PX + HEADER_HEIGHT_PX;
        const redGridWidth = innerWidth;
        const redGridHeight = RED_SECTION_HEIGHT_PX - HEADER_HEIGHT_PX;

        this.drawSelectedMarks(page, whiteGridX, whiteGridY, whiteGridWidth, whiteGridHeight, selectedWhites, 69);
        this.drawSelectedMarks(page, redGridX, redGridY, redGridWidth, redGridHeight, selectedReds, 26);
    }

    private static drawSelectedMarks(
        page: PDFPage,
        gridX: number,
        gridY: number,
        gridWidth: number,
        gridHeight: number,
        selectedNumbers: number[],
        maxNumbers: number
    ): void {
        const rows = Math.ceil(maxNumbers / GRID_COLUMNS);
        const cellWidth = gridWidth / GRID_COLUMNS;
        const cellHeight = gridHeight / rows;

        for (const num of selectedNumbers) {
            if (num < 1 || num > maxNumbers) continue;
            const col = (num - 1) % GRID_COLUMNS;
            const row = Math.floor((num - 1) / GRID_COLUMNS);

            const rectX = gridX + col * cellWidth + (cellWidth - MARK_WIDTH_PX) / 2;
            const rectTopY = gridY + row * cellHeight + (cellHeight - MARK_HEIGHT_PX) / 2;
            const rectY = TICKET_HEIGHT_PX - (rectTopY + MARK_HEIGHT_PX);

            page.drawRectangle({
                x: pxToPt(rectX * VIRTUAL_SCALE),
                y: pxToPt(rectY * VIRTUAL_SCALE),
                width: pxToPt(MARK_WIDTH_PX * VIRTUAL_SCALE),
                height: pxToPt(MARK_HEIGHT_PX * VIRTUAL_SCALE),
                color: rgb(0, 0, 0),
            });
        }
    }

    /**
     * Downloads a PDF file
     */
    static downloadPDF(pdfBytes: Uint8Array, filename: string = 'lottery-slip.pdf'): void {
        const arrayBuffer = new ArrayBuffer(pdfBytes.byteLength);
        new Uint8Array(arrayBuffer).set(pdfBytes);
        const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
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
        const arrayBuffer = new ArrayBuffer(pdfBytes.byteLength);
        new Uint8Array(arrayBuffer).set(pdfBytes);
        const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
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
