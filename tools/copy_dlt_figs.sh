#!/bin/bash
# copy DLT (dlt-neurips2013) figures into assets
set -e
mkdir -p assets/figs/dlt-neurips2013
cp .cache/figs/dlt-neurips2013/fig1.png assets/figs/dlt-neurips2013/fig1.png
cp .cache/figs/dlt-neurips2013/m_fig2.png assets/figs/dlt-neurips2013/fig2.png
cp .cache/figs/dlt-neurips2013/fig3.png assets/figs/dlt-neurips2013/fig3.png
cp .cache/figs/dlt-neurips2013/fig4.png assets/figs/dlt-neurips2013/fig4.png
ls -la assets/figs/dlt-neurips2013/