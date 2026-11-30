//store in session storage if the person has visted the site
//if they havent add their view to the counter, otherwise skip

const BASE = `https://portfolio-worker.guzinskinatan.workers.dev`

export async function setViewCount(): Promise<number | null>
{
    try
    {
        //store if the viewcount has already been peeped in the local storage
        const shouldCount = !sessionStorage.getItem("viewCounted");
        if(shouldCount) { sessionStorage.setItem("viewCounted", "1")}

        //make the fetch call based on if we should update the count or not
        const response = await fetch(`${BASE}/views`, {
            method: shouldCount ? "POST" : "GET"
        });

        if(!response.ok)
        {
            return null
        }

        const data = await response.json();
        return data.viewCount ?? null;
    }
    catch
    {
        return null;
    }

}