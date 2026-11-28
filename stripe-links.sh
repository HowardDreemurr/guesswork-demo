#!/usr/bin/env bash
# Creates the demo's products, prices and Payment Links in Stripe's test mode, and prints the
# links to paste into the Guesswork dashboard as checkout links. Needs the Stripe CLI, signed in
# with `stripe login`. The CLI works in test mode unless told otherwise, so nobody is charged.
#
# Each plan gets several prices, so different paywalls can sell the same plan at different prices.
# Every link sends the buyer to the demo site's success page after paying.
set -euo pipefail

SITE="${SITE:-https://howarddreemurr.github.io/guesswork-demo}"

# Reads one field from the JSON the CLI prints.
# The CLI may print notes around the JSON, so only what is between the outer braces is read.
field() {
  python -c "import sys, json; t = sys.stdin.read(); print(json.loads(t[t.index('{'):t.rindex('}') + 1])['$1'])"
}

product() {
  stripe products create --name="$1" -d "metadata[demo]=guesswork" | field id
}

# link <product id> <label> <amount in cents> <month|year> <success page>
link() {
  local price
  price=$(stripe prices create --product="$1" --unit-amount="$3" --currency=usd \
    -d "recurring[interval]=$4" -d "nickname=$2" | field id)
  local url
  url=$(stripe payment_links create \
    -d "line_items[0][price]=$price" -d "line_items[0][quantity]=1" \
    -d "after_completion[type]=redirect" \
    -d "after_completion[redirect][url]=$SITE/$5" | field url)
  printf '%-22s %s\n' "$2" "$url"
}

pro=$(product "Fernleaf Pro")
max=$(product "Fernleaf Max")

echo "Success page for the whole site: /guesswork-demo/thanks"
echo
link "$pro" "Pro monthly \$19" 1900 month thanks
link "$pro" "Pro monthly \$24" 2400 month thanks
link "$pro" "Pro monthly \$29" 2900 month thanks
link "$pro" "Pro yearly \$190" 19000 year thanks
link "$pro" "Pro yearly \$240" 24000 year thanks
link "$pro" "Pro yearly \$290" 29000 year thanks
link "$max" "Max monthly \$49" 4900 month thanks
link "$max" "Max monthly \$59" 5900 month thanks
link "$max" "Max yearly \$490" 49000 year thanks
link "$max" "Max yearly \$590" 59000 year thanks
