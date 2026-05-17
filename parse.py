import json
import collections

order = [
    "IIM Ahmedabad", "IIM Bangalore", "IIM Calcutta", "ISB", "FMS", "XLRI",
    "IIM Lucknow", "MDI", "IIM Kozhikode", "IIM Indore", "BITSOM", "SRCC",
    "IIT Delhi", "IIT Bombay", "Hindu College", "IIM Udaipur", "IIM Rohtak",
    "IIM Visakhapatnam", "DTU", "IIM Raipur", "IIM Ranchi", "Ramjas College",
    "IIM Bodh Gaya"
]

data = """./Casebooks/BITSOM/2023.pdf
./Casebooks/DTU/2021.pdf
./Casebooks/DTU/2022.pdf
./Casebooks/DTU/2023.pdf
./Casebooks/DTU/2025.pdf
./Casebooks/FMS/2020.pdf
./Casebooks/FMS/2021.pdf
./Casebooks/FMS/2023.pdf
./Casebooks/FMS/2024.pdf
./Casebooks/FMS/2025.pdf
./Casebooks/Hindu College/2021.pdf
./Casebooks/Hindu College/2024.pdf
./Casebooks/IIM Ahmedabad/2018.pdf
./Casebooks/IIM Ahmedabad/2019.pdf
./Casebooks/IIM Ahmedabad/2020.pdf
./Casebooks/IIM Ahmedabad/2021.pdf
./Casebooks/IIM Ahmedabad/2022.pdf
./Casebooks/IIM Ahmedabad/2023.pdf
./Casebooks/IIM Ahmedabad/2024.pdf
./Casebooks/IIM Ahmedabad/2025.pdf
./Casebooks/IIM Bangalore/2021-A.pdf
./Casebooks/IIM Bangalore/2021-B.pdf
./Casebooks/IIM Bangalore/2022-A.pdf
./Casebooks/IIM Bangalore/2022-B.pdf
./Casebooks/IIM Bangalore/2024-A.pdf
./Casebooks/IIM Bangalore/2024-B.pdf
./Casebooks/IIM Bangalore/2025-A.pdf
./Casebooks/IIM Bangalore/2025-B.pdf
./Casebooks/IIM Bodh Gaya/2023.pdf
./Casebooks/IIM Bodh Gaya/2024.pdf
./Casebooks/IIM Calcutta/2020.pdf
./Casebooks/IIM Calcutta/2021.pdf
./Casebooks/IIM Calcutta/2022.pdf
./Casebooks/IIM Calcutta/2023.pdf
./Casebooks/IIM Calcutta/2024.pdf
./Casebooks/IIM Calcutta/2025.pdf
./Casebooks/IIM Indore/2023.pdf
./Casebooks/IIM Indore/2024.pdf
./Casebooks/IIM Indore/2025.pdf
./Casebooks/IIM Kozhikode/2022.pdf
./Casebooks/IIM Kozhikode/2024.pdf
./Casebooks/IIM Kozhikode/2025.pdf
./Casebooks/IIM Lucknow/2020.pdf
./Casebooks/IIM Lucknow/2021.pdf
./Casebooks/IIM Lucknow/2022.pdf
./Casebooks/IIM Lucknow/2023.pdf
./Casebooks/IIM Lucknow/2024.pdf
./Casebooks/IIM Lucknow/2025.pdf
./Casebooks/IIM Raipur/2023.pdf
./Casebooks/IIM Raipur/2024.pdf
./Casebooks/IIM Ranchi/2023.pdf
./Casebooks/IIM Rohtak/2022.pdf
./Casebooks/IIM Rohtak/2023.pdf
./Casebooks/IIM Rohtak/2024.pdf
./Casebooks/IIM Udaipur/2021.pdf
./Casebooks/IIM Udaipur/2023.pdf
./Casebooks/IIM Udaipur/2025.pdf
./Casebooks/IIM Visakhapatnam/2023.pdf
./Casebooks/IIM Visakhapatnam/2024.pdf
./Casebooks/IIT Bombay/2025.pdf
./Casebooks/IIT Delhi/2025.pdf
./Casebooks/ISB/2023.pdf
./Casebooks/ISB/2025.pdf
./Casebooks/MDI/2022.pdf
./Casebooks/MDI/2023.pdf
./Casebooks/MDI/2024.pdf
./Casebooks/MDI/2025.pdf
./Casebooks/Ramjas College/2022.pdf
./Casebooks/Ramjas College/2023.pdf
./Casebooks/SRCC/2021.pdf
./Casebooks/SRCC/2022.pdf
./Casebooks/SRCC/2023.pdf
./Casebooks/SRCC/2024.pdf
./Casebooks/SRCC/2025.pdf
./Casebooks/XLRI/2018.pdf
./Casebooks/XLRI/2019.pdf
./Casebooks/XLRI/2020.pdf
./Casebooks/XLRI/2021.pdf
./Casebooks/XLRI/2022.pdf
./Casebooks/XLRI/2023.pdf
./Casebooks/XLRI/2024.pdf"""

colleges = collections.defaultdict(dict)

for line in data.strip().split('\n'):
    parts = line.split('/')
    college = parts[2]
    filename = parts[3].replace('.pdf', '')
    if '-' in filename:
        year, version = filename.split('-')
        if year not in colleges[college]:
            colleges[college][year] = {}
        colleges[college][year][version] = line
    else:
        colleges[college][filename] = line

result = []
for o in order:
    if o in colleges:
        # sorted by year descending
        years = sorted(colleges[o].keys(), reverse=True)
        files = {}
        for y in years:
            files[y] = colleges[o][y]
        result.append({"name": o, "years": years, "files": files})

with open("colleges_data.json", "w") as f:
    json.dump(result, f, indent=2)

