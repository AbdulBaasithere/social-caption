#!/bin/bash
cd frontend/build
python3 -m http.server 3000 > ../../frontend.log 2>&1 &
