import { Alert, Button } from "innovations-ui-kit";
import { useRouteError, isRouteErrorResponse } from "react-router";

export function RouteErrorBoundary() {
    const error = useRouteError();
    if (isRouteErrorResponse(error)) {
        return <Alert tone="danger" title={`${error.status} ${error.statusText}`} />;
    }
    if (error instanceof Error) {
        return (
            <>
                <Alert tone="danger" title="An error occurred" >An error occurred: {error.message}</Alert>
                <Button onClick={() => window.location.reload()}>Reload</Button>
                <Button onClick={() => window.location.href = `${import.meta.env.BASE_URL}cases`}>Go to cases</Button>
            </>
        )
    }
    return (
        <>
            <Alert tone="danger" title="An unknown error occurred">An unknown error occurred</Alert>
            <Button onClick={() => window.location.reload()}>Reload</Button>
            <Button onClick={() => window.location.href = `${import.meta.env.BASE_URL}cases`}>Go to cases</Button>
        </>
    )

}