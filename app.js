/* BEGIN Edison Mulgeci*/
(function () {
    var timeRangeSelect = document.getElementById("timeRange");
    var magnitudeSelect = document.getElementById("magnitudeRange");
    var loadButton = document.getElementById("loadButton");
    var tableBody = document.getElementById("earthquakeTableBody");
    var messageBox = document.getElementById("messageBox");
    var loadingSpinner = document.getElementById("loadingSpinner");

    function resetMessage() {
        if (!messageBox) {
            return;
        }
        messageBox.textContent = "";
        messageBox.className = "ms-3 alert mb-0 d-none";
    }

    function showMessage(text, alertClass) {
        if (!messageBox) {
            return;
        }
        messageBox.textContent = text;
        messageBox.className = "ms-3 alert mb-0 " + alertClass;
    }

    function setLoading(isLoading) {
        if (!loadingSpinner || !loadButton) {
            return;
        }
        if (isLoading) {
            loadingSpinner.classList.remove("d-none");
            loadButton.disabled = true;
        } else {
            loadingSpinner.classList.add("d-none");
            loadButton.disabled = false;
        }
    }

    function formatTime(timestampMs) {
        var date = new Date(timestampMs);
        if (isNaN(date.getTime())) {
            return "N/A";
        }
        return date.toLocaleString();
    }

    function getSeverityClass(magnitude) {
        if (typeof magnitude !== "number") {
            return "";
        }
        if (magnitude >= 5) {
            return "table-danger";
        }
        if (magnitude >= 3) {
            return "table-warning";
        }
        return "table-success";
    }

    function buildFeedUrl() {
        if (!timeRangeSelect || !magnitudeSelect) {
            throw new Error("Missing filter elements.");
        }

        var timeValue = timeRangeSelect.value;
        var magValue = magnitudeSelect.value;

        if (!timeValue || !magValue) {
            throw new Error("Invalid filter values.");
        }

        var baseUrl = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/";
        var feedName = magValue + "_" + timeValue + ".geojson";
        return baseUrl + feedName;
    }

    function renderTable(features) {
        if (!tableBody) {
            return;
        }

        tableBody.innerHTML = "";

        for (var i = 0; i < features.length; i++) {
            var feature = features[i] || {};
            var properties = feature.properties || {};
            var geometry = feature.geometry || {};
            var coordinates = Array.isArray(geometry.coordinates) ? geometry.coordinates : [];

            var mag = typeof properties.mag === "number" ? properties.mag : null;
            var place = properties.place || "Unknown location";
            var time = properties.time;
            var lon = coordinates.length > 0 ? coordinates[0] : null;
            var lat = coordinates.length > 1 ? coordinates[1] : null;
            var depth = coordinates.length > 2 ? coordinates[2] : null;

            var row = document.createElement("tr");
            var severityClass = getSeverityClass(mag);
            if (severityClass) {
                row.classList.add(severityClass);
            }

            var magText = mag !== null ? mag.toFixed(1) : "N/A";
            var depthText = depth !== null && depth !== undefined ? depth.toFixed(1) + " km" : "N/A";
            var coordText =
                lat !== null && lon !== null
                    ? lat.toFixed(2) + ", " + lon.toFixed(2)
                    : "N/A";
            var timeText = typeof time === "number" ? formatTime(time) : "N/A";

            row.innerHTML =
                "<td>" + magText + "</td>" +
                "<td>" + place + "</td>" +
                "<td>" + depthText + "</td>" +
                "<td>" + coordText + "</td>" +
                "<td>" + timeText + "</td>";

            tableBody.appendChild(row);
        }
    }

    function loadEarthquakes() {
        resetMessage();
        setLoading(true);

        var url;
        try {
            url = buildFeedUrl();
        } catch (error) {
            setLoading(false);
            showMessage("Please select both time range and magnitude.", "alert-warning");
            return;
        }

        fetch(url)
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Network response was not ok.");
                }
                return response.json();
            })
            .then(function (data) {
                var features = Array.isArray(data.features) ? data.features : [];

                if (features.length === 0) {
                    tableBody.innerHTML = "";
                    showMessage("No earthquakes found for this filter.", "alert-info");
                } else {
                    renderTable(features);
                    resetMessage();
                }

                setLoading(false);
            })
            .catch(function () {
                tableBody.innerHTML = "";
                showMessage("Could not load earthquake data. Please try again later.", "alert-danger");
                setLoading(false);
            });
    }

    if (loadButton) {
        loadButton.addEventListener("click", loadEarthquakes);
    }

    if (timeRangeSelect && magnitudeSelect) {
        loadEarthquakes();
    }
})();
/* END Edison Mulgeci */
