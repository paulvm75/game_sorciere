#!/bin/bash
curl -s --max-time ${T:-280} --data-binary @- http://localhost:${P:-8799}/
