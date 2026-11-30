#!/bin/bash
mkdir -p out
javac -cp "lib/*" -d out src/*.java || exit 1
java -cp "out:lib/*" Main db.properties
