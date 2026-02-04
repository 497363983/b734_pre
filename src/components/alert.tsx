import { Alert } from "@mantine/core";
import { memo } from "react";

/**
 * New memoized component for the alert overlay.
 * Extracted for reusability and to isolate re-renders.
 */
const AlertComponent = memo(function AlertComponent({
    newAlert,
    setNewAlert,
}: {
    newAlert: string;
    setNewAlert: (alert: string) => void;
}) {
    if (newAlert === '') return null;
    return (
        <div className="fixed z-20 top-0 left-0 w-full h-full flex items-center justify-center" onClick={() => setNewAlert('')}>
            <Alert variant="white" color="rgba(245, 179, 73, 1)" title="Invalid Action" withCloseButton>
                {newAlert}
            </Alert>
        </div>
    );
});

export default AlertComponent;